import express from 'express'
import http from 'http'
import { WebSocketServer } from 'ws'
import path from 'path'
import fs from 'fs'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import slowDown from 'express-slow-down'
import csurf from 'csurf'
import Joi from 'joi'
import bcrypt from 'bcryptjs'
import session from 'express-session'
import dotenv from 'dotenv'
dotenv.config()

const PORT = Number(process.env.PORT || 8080)
const HOST = process.env.HOST || '0.0.0.0'
const DATA_DIR = path.join('.', 'data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const SESSION_SECRET = process.env.SESSION_SECRET || 'please-change-this-very-strong-secret'
const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE || 'sid'
const TRUST_PROXY = (process.env.TRUST_PROXY || 'true') === 'true'
const CRYPTOBOT_TOKEN = process.env.CRYPTOBOT_TOKEN || ''
const CRYPTOBOT_TEST_TOKEN = process.env.CRYPTOBOT_TEST_TOKEN || ''
const USE_TESTNET = (process.env.USE_TESTNET || 'true') === 'true'
const API_URL = USE_TESTNET ? 'https://testnet-pay.crypt.bot/api' : 'https://pay.crypt.bot/api'
const BOT_TOKEN = USE_TESTNET ? CRYPTOBOT_TEST_TOKEN : CRYPTOBOT_TOKEN

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })

let sessionStore = null
let redisClient = null

async function setupSessionStore() {
  // Если Redis отключен явно, сразу используем MemoryStore
  if (process.env.REDIS_DISABLED || 'true' === 'true') {
    console.log('Redis explicitly disabled, using MemoryStore')
    sessionStore = new session.MemoryStore()
    return
  }

  try {
    const { createClient } = await import('redis')
    const connectRedis = (await import('connect-redis')).default
    
    // Определяем URL для подключения к Redis в зависимости от окружения
    const redisUrls = [
      process.env.REDIS_URL, // Пользовательский URL из переменных окружения
      'redis://localhost:6379', // Локальная разработка
      'redis://127.0.0.1:6379', // Локальная разработка
      'redis://redis:6379' // Docker окружение
    ].filter(Boolean) // Убираем пустые значения

    let connected = false

    for (const url of redisUrls) {
      try {
        console.log(`Trying to connect to Redis at: ${url}`)
        
        const client = createClient({
          url,
          socket: {
            connectTimeout: 2000, // Таймаут подключения 2 секунды
            reconnectStrategy: (retries) => {
              if (retries > 3) {
                console.log('Too many retries, giving up on Redis')
                return false
              }
              return Math.min(retries * 100, 3000)
            }
          }
        })

        client.on('error', (err) => {
          if (!connected) {
            console.log(`Redis connection error for ${url}:`, err.message)
          }
        })

        client.on('connect', () => {
          console.log(`Redis connecting to: ${url}`)
        })

        client.on('ready', () => {
          console.log(`Redis ready: ${url}`)
          connected = true
        })

        // Пытаемся подключиться с таймаутом
        await Promise.race([
          client.connect(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Connection timeout')), 3000)
          )
        ])
        
        const RedisStore = connectRedis(session)
        sessionStore = new RedisStore({
          client: client,
          prefix: 'sess:',
          ttl: 30 * 24 * 3600 // 30 дней в секундах
        })
        
        redisClient = client
        console.log('Successfully connected to Redis at:', url)
        return

      } catch (error) {
        console.log(`Failed to connect to Redis at ${url}:`, error.message)
        // Продолжаем пробовать следующий URL
      }
    }

    // Если ни одно подключение не удалось
    throw new Error('All Redis connection attempts failed')

  } catch (error) {
    console.log('Redis not available, using MemoryStore. Sessions will be lost on restart.')
    sessionStore = new session.MemoryStore()
  }
}

function readUsers() {
  try {
    const txt = fs.readFileSync(USERS_FILE, 'utf8') || '[]'
    return JSON.parse(txt)
  } catch (e) {
    fs.writeFileSync(USERS_FILE, '[]', 'utf8')
    return []
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8')
}

function safeUser(u) {
  const out = { ...u }
  delete out.pass
  return out
}

function attachSecurity(app, sessionMiddleware) {
  if (TRUST_PROXY) {
    app.set('trust proxy', 1)
    console.log('Trust proxy enabled')
  }
  
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'"],
          imgSrc: ["'self'", 'data:'],
          styleSrc: ["'self'", "'unsafe-inline'"]
        }
      },
      crossOriginResourcePolicy: { policy: 'same-origin' }
    })
  )
  
  app.use(express.json({ limit: '10kb' }))
  app.use(cookieParser())
  
  const globalLimiter = rateLimit({ 
    windowMs: 15 * 60000, 
    max: 2000, 
    standardHeaders: true, 
    legacyHeaders: false 
  })
  
  const authLimiter = rateLimit({ 
    windowMs: 15 * 60000, 
    max: 30, 
    message: { ok: false, error: 'Too many requests' } 
  })
  
  app.use(globalLimiter)
  app.use(['/api/login', '/api/register', '/api/guest'], authLimiter)
  
  const speed = slowDown({ 
    windowMs: 15 * 60000, 
    delayAfter: 500, 
    delayMs: () => 250 
  })
  
  app.use(speed)
  app.use(sessionMiddleware)
  
  app.use(csurf({ 
    ignoreMethods: ['GET', 'HEAD', 'OPTIONS'], 
    cookie: false 
  }))
  
  app.use((req, res, next) => {
    const ua = (req.headers['user-agent'] || '').toString()
    if (!ua) return res.status(403).json({ ok: false, error: 'no_user_agent' })
    next()
  })
  
  app.get('/api/csrf-token', (req, res) => res.json({ csrfToken: req.csrfToken() }))
}

const registerSchema = Joi.object({
  nick: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().max(254).required(),
  pass: Joi.string().min(8).max(256).required()
})

const loginSchema = Joi.object({ 
  nickOrEmail: Joi.string().required(), 
  pass: Joi.string().required() 
})

async function main() {
  await setupSessionStore()
  
  const ONE_MONTH = 30 * 24 * 3600 * 1000
  const sessionOptions = {
    name: SESSION_COOKIE_NAME,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: ONE_MONTH
    }
  }
  
  const sessionMiddleware = session(sessionOptions)
  const app = express()
  const server = http.createServer(app)
  const wss = new WebSocketServer({ server, clientTracking: true })
  
  app.use(express.static(path.join('.', 'public'), { maxAge: '1d' }))
  attachSecurity(app, sessionMiddleware)
  
  if (!fs.existsSync(USERS_FILE)) writeUsers([])

  function getSessionUserId(req) {
    return req.session && req.session.userId ? req.session.userId : null
  }

  app.get('/', (req, res, next) => {
    const sid = getSessionUserId(req)
    const users = readUsers()
    if (sid && users.some(u => u.id === sid)) return res.redirect('/game.html')
    next()
  })

  app.post('/api/register', async (req, res, next) => {
    try {
      const { error, value } = registerSchema.validate(req.body)
      if (error) return res.status(400).json({ ok: false, error: error.message })
      
      const { nick, email, pass } = value
      const users = readUsers()
      const exists = users.find(u =>
        (typeof u.nick === 'string' && u.nick.toLowerCase() === nick.toLowerCase()) ||
        (typeof u.email === 'string' && u.email.toLowerCase() === email.toLowerCase())
      )
      
      if (exists) return res.status(400).json({ ok: false, error: 'user_exists' })
      
      const id = cryptoUUID()
      const hashed = await bcrypt.hash(pass, 12)
      const base = createBaseUser(id, nick, email, hashed)
      users.push(base)
      writeUsers(users)
      
      req.session.userId = id
      res.json({ ok: true, id })
    } catch (err) {
      next(err)
    }
  })

  app.post('/api/login', async (req, res, next) => {
    try {
      const { error, value } = loginSchema.validate(req.body)
      if (error) return res.status(400).json({ ok: false, error: error.message })
      
      const { nickOrEmail, pass } = value
      const users = readUsers()
      const user = users.find(u =>
        (typeof u.nick === 'string' && u.nick.toLowerCase() === nickOrEmail.toLowerCase()) ||
        (typeof u.email === 'string' && u.email.toLowerCase() === nickOrEmail.toLowerCase())
      )
      
      if (!user) return res.status(400).json({ ok: false, error: 'invalid_credentials' })
      
      const ok = await bcrypt.compare(pass, user.pass || '')
      if (!ok) return res.status(400).json({ ok: false, error: 'invalid_credentials' })
      
      user.data_last = new Date().toISOString()
      writeUsers(users)
      req.session.userId = user.id
      res.json({ ok: true, id: user.id })
    } catch (err) {
      next(err)
    }
  })

  app.post('/api/guest', (req, res) => {
    const users = readUsers()
    const id = cryptoUUID()
    const nick = 'bomberman' + Math.floor(Math.random() * 10000).toString().padStart(4, '0')
    const hashed = bcrypt.hashSync(cryptoUUID().slice(0, 8), 10)
    const u = createBaseUser(id, nick, -1, hashed, true)
    users.push(u)
    writeUsers(users)
    req.session.userId = id
    res.json({ ok: true, id, nick })
  })

  app.post('/api/session/:id', (req, res) => {
    const id = req.params.id
    const u = readUsers().find(x => x.id === id)
    if (!u) return res.status(400).json({ ok: false })
    req.session.userId = id
    res.json({ ok: true })
  })

  app.post('/logout', (req, res) => {
    req.session.destroy(err => { 
      if (err) console.warn('Session destroy error:', err) 
    })
    res.clearCookie(SESSION_COOKIE_NAME)
    res.json({ ok: true })
  })

  app.get('/api/user/me', (req, res) => {
    const sid = getSessionUserId(req)
    const users = readUsers()
    const user = users.find(u => u.id.toString() === sid)
    if (!user) return res.status(403).json({ ok: false })
    res.json({ ok: true, user: safeUser(user) })
  })

  app.get('/api/achievs', (req, res) => {
    const sid = getSessionUserId(req)
    const users = readUsers()
    const user = users.find(u => u.id.toString() === sid)
    if (!user) {
      console.warn('User not found for session:', sid)
      return res.status(403).json({ ok: false })
    }
    res.json({
      ok: true,
      achievs: {
        players_killed: user.kill_player,
        full_rounds: user.full_round,
        medals: Number(user.gold_medal) + Number(user.silver_medal) + Number(user.bronze_medal)
      }
    })
  })

  app.post('/api/buyPaurap', (req, res) => {
    const sid = getSessionUserId(req)
    const users = readUsers()
    const user = users.find(u => u.id === sid)
    if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
    
    const { paurap } = req.body
    if (!paurap) return res.status(400).json({ ok: false, error: 'paurap required' })
    
    const perk = user.perks.find(p => p.name === paurap)
    if (!perk) return res.status(404).json({ ok: false, error: 'Paurap not found' })
    
    if ((user.plutonium || 0) < 5) return res.status(400).json({ ok: false, error: 'not_enough_pluto' })
    
    user.plutonium -= 5
    perk.seconds = (perk.seconds || 0) + 3600
    writeUsers(users)
    res.json({ ok: true, plutonium: user.plutonium, perk })
  })

  app.post('/api/user/updatePluto', (req, res) => {
    const users = readUsers()
    const sid = getSessionUserId(req)
    const user = users.find(u => u.id === sid)
    if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
    
    const { summ } = req.body
    if (summ) user.plutonium = (user.plutonium || 0) + Number(summ)
    writeUsers(users)
    return res.json({ ok: true })
  })

  app.post('/api/user/updatePaurape', (req, res) => {
    const users = readUsers()
    const sid = getSessionUserId(req)
    const user = users.find(u => u.id === sid)
    if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
    
    const { paurap } = req.body
    if (!paurap) return res.status(400).json({ ok: false, error: 'Paurap name is required' })
    
    if (!Array.isArray(user.perks)) return res.status(500).json({ ok: false, error: 'Invalid perks structure' })
    
    const perk = user.perks.find(p => p.name === paurap)
    if (!perk) return res.status(404).json({ ok: false, error: 'Paurap not found' })
    
    const currentExpire = perk.seconds || 0
    perk.seconds = currentExpire + 3600
    writeUsers(users)
    res.json({ ok: true, perk })
  })

  app.post('/api/user/skin', (req, res) => {
    const users = readUsers()
    const sid = getSessionUserId(req)
    const user = users.find(u => u.id === sid)
    if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
    
    const { skin } = req.body
    if (skin) user.skin = skin
    writeUsers(users)
    return res.json({ ok: true })
  })

  app.post('/api/user/updateLang', (req, res) => {
    const users = readUsers()
    const sid = getSessionUserId(req)
    const user = users.find(u => u.id === sid)
    if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
    
    const { lang } = req.body
    if (lang) user.lang = lang
    writeUsers(users)
    res.json({ ok: true })
  })

  app.post('/api/settings/framerate', (req, res) => {
    try {
      const users = readUsers()
      const sid = getSessionUserId(req)
      const user = users.find(u => u.id === sid)
      if (!user) return res.status(403).json({ ok: false, error: 'User not found' })
      
      let { fps } = req.body
      fps = Number(fps)
      if (!fps || fps < 1 || fps > 240) return res.status(400).json({ ok: false, error: 'invalid_fps' })
      
      user.framerate = fps
      writeUsers(users)
      return res.json({ ok: true, fps })
    } catch (err) {
      console.error('Error updating framerate:', err)
      return res.status(500).json({ ok: false, error: 'server_error' })
    }
  })

  app.post('/api/create_invoice', async (req, res) => {
    const { amount } = req.body
    try {
      const r = await fetch(`${API_URL}/createInvoice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Crypto-Pay-API-Token': BOT_TOKEN
        },
        body: JSON.stringify({
          asset: 'USDT',
          amount: amount,
          description: 'Support for BomberGame creator'
        })
      })
      const data = await r.json()
      if (data.ok) {
        return res.json({
          pay_url: data.result.pay_url,
          invoice_id: data.result.invoice_id
        })
      } else {
        return res.status(400).json({ error: data })
      }
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: 'server error' })
    }
  })

  app.get('/api/check_invoice/:id', async (req, res) => {
    try {
      const r = await fetch(`${API_URL}/getInvoices?invoice_ids=${req.params.id}`, {
        headers: { 'Crypto-Pay-API-Token': BOT_TOKEN }
      })
      const data = await r.json()
      if (data.ok) {
        const invoice = data.result.items[0]
        return res.json({ status: invoice.status })
      } else {
        return res.status(400).json({ error: data })
      }
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: 'server error' })
    }
  })

  const MAX_WS_PER_IP = Number(process.env.MAX_WS_PER_IP || 10)
  const wsConnectionsByIp = new Map()

  wss.on('connection', (ws, req) => {
    sessionMiddleware(req, {}, () => {
      const ip = req.socket.remoteAddress
      const count = wsConnectionsByIp.get(ip) || 0
      if (count >= MAX_WS_PER_IP) {
        ws.terminate()
        return
      }
      wsConnectionsByIp.set(ip, count + 1)
      ws.isAlive = true
      ws.on('pong', () => { ws.isAlive = true })
      ws.on('close', () => {
        const c = wsConnectionsByIp.get(ip) || 1
        wsConnectionsByIp.set(ip, Math.max(0, c - 1))
      })
      if (req.session && req.session.userId) ws.userId = req.session.userId
      ws.on('message', msg => {
        try {
          const data = JSON.parse(msg.toString())
          if (data.action === 'ping') ws.send(JSON.stringify({ action: 'pong' }))
        } catch (e) {}
      })
    })
  })

  setInterval(() => {
    wss.clients.forEach(ws => {
      if (!ws.isAlive) return ws.terminate()
      ws.isAlive = false
      ws.ping()
    })
  }, 30000)

  app.use((err, req, res, next) => {
    if (err && err.code === 'EBADCSRFTOKEN') return res.status(403).json({ ok: false, error: 'invalid_csrf' })
    next(err)
  })

  app.use((err, req, res, next) => {
    console.error('Unhandled error:', err && err.stack ? err.stack : err)
    if (res.headersSent) return next(err)
    res.status(500).json({ ok: false, error: 'server_error' })
  })

  server.listen(PORT, HOST, () => {
    console.log(`Server started on ${HOST}:${PORT}`)
    console.log(`Session store: ${sessionStore.constructor.name}`)
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
  })

  function cryptoUUID() {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
      (c ^ (cryptoRandom() & 15 >> c / 4)).toString(16)
    )
  }
  
  function cryptoRandom() {
    return Math.floor(Math.random() * 256)
  }

  function createBaseUser(id, nick, email, hashedPass, guest = false) {
    return {
      id,
      nick,
      email,
      pass: hashedPass,
      guest,
      lvl: 1,
      exp: 0,
      money: 0,
      plutonium: 0,
      coll_gold: 0,
      coll_plutonium: 0,
      scored_goal: 0,
      capture_flags: 0,
      gold_medal: 0,
      silver_medal: 0,
      bronze_medal: 0,
      kill_player: 0,
      kill_bot: 0,
      kill_bomb: 0,
      kill_monster: 0,
      death: 0,
      round: 0,
      full_round: 0,
      framerate: 60,
      data_reg: new Date().toISOString(),
      data_last: new Date().toISOString(),
      play_time: 0,
      time_menu_game: 0,
      lang: 'en',
      telegram_id: guest ? -1 : '',
      telegram_name: guest ? -1 : '',
      skins: ['default', 'coll'],
      perks: [
        { name: 'more_bombs', round: 0, count: 0, seconds: null },
        { name: 'more_fire', round: 0, count: 0, seconds: null },
        { name: 'prickly_bomb', round: 0, count: 0, seconds: null },
        { name: 'autojetpack', round: null, count: null, seconds: 0 },
        { name: 'autoshield', round: null, count: null, seconds: 0 },
        { name: 'immune', round: null, count: null, seconds: 0 },
        { name: 'card', round: null, count: null, seconds: 0 },
        { name: 'start_kit', round: null, count: null, seconds: 0 },
        { name: 'turret', round: null, count: 0, seconds: null },
        { name: 'hammer', round: null, count: 0, seconds: null },
        { name: 'lucky_mine', round: 0, count: 0, seconds: null }
      ]
    }
  }

  process.on('SIGINT', async () => {
    console.log('Shutting down')
    if (redisClient) {
      try {
        await redisClient.quit()
        console.log('Redis connection closed')
      } catch (e) {
        console.log('Error closing Redis connection:', e.message)
      }
    }
    server.close()
    process.exit(0)
  })
}

main().catch(err => { 
  console.error('Startup error:', err && err.stack ? err.stack : err)
  process.exit(1) 
})

process.on('unhandledRejection', reason => { 
  console.error('Unhandled rejection:', reason) 
})

process.on('uncaughtException', err => { 
  console.error('Uncaught exception:', err) 
})