import mapData from '../data/map.js';
import skins from '../data/assets.js';
import { getSkin, getSkins, getCsrfToken } from './api/call_get.js';
import { updateSkinDescription } from './app_UX.js'


let canvas, ctx, player, currentSkinName, currentSkin, playerSkins;
let currentFrame = 0, frameTimer = 0;
let lastDir = 'down';
let moving = false;
let moveTarget = null;
const speed = 1.5;
let tilesetImage = null;

window.addEventListener('DOMContentLoaded', async () => {
  currentSkinName = await getSkin() || 'default';
  currentSkin = skins[currentSkinName] || skins.default;
  playerSkins = await getSkins() || ["default"];

  await preloadSkin(currentSkin);
  await preloadTileset();
  renderSkins();
  initMap();
});

function initMap() {
  canvas = document.createElement('canvas');
  canvas.width = mapData.tileWidth * Math.ceil(600 / mapData.tileWidth);
  canvas.height = mapData.tileHeight * Math.ceil(165 / mapData.tileHeight);
  ctx = canvas.getContext('2d');
  document.getElementById('mapGrid').appendChild(canvas);

  createPlayer(currentSkin);

  canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    handleMove({ x, y });
  });

  requestAnimationFrame(gameLoop);
}

async function preloadSkin(skin) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = skin.img;
    img.onload = () => {
      skin.image = img;
      resolve();
    };
    img.onerror = reject;
  });
}

async function preloadTileset() {
  if (!mapData.tilesetUrl) return;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = mapData.tilesetUrl;
    img.onload = () => {
      tilesetImage = img;
      resolve();
    };
    img.onerror = reject;
  });
}

function drawBackground() {
  ctx.fillStyle = "#228B22";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (tilesetImage && mapData.tiles.grass) {
    const g = mapData.tiles.grass;
    const sx = (g.num - 1) * mapData.tileWidth;
    const sy = (g.row - 1) * mapData.tileHeight;

    for (let y = 0; y < canvas.height; y += mapData.tileHeight) {
      for (let x = 0; x < canvas.width; x += mapData.tileWidth) {
        ctx.drawImage(
          tilesetImage,
          sx, sy, mapData.tileWidth, mapData.tileHeight,
          x, y, mapData.tileWidth, mapData.tileHeight
        );
      }
    }
  }
}

function createPlayer(skin) {
  const displayW = skin.w * skin.drawScale;
  const displayH = skin.h * skin.drawScale;
  const gameW = skin.w * (skin.gameScale || skin.drawScale);
  const gameH = skin.h * (skin.gameScale || skin.drawScale);

  if (!player) {
    player = {
      x: (canvas.width - displayW) / 2,
      y: (canvas.height - displayH) / 2,
      w: displayW,
      h: displayH,
      gameW: gameW,
      gameH: gameH,
      dir: 'down',
      anim: 'stop'
    };
  } else {
    const oldCenterX = player.x + player.w / 2;
    const oldCenterY = player.y + player.h / 2;

    player.w = displayW;
    player.h = displayH;
    player.gameW = gameW;
    player.gameH = gameH;

    player.x = oldCenterX - displayW / 2;
    player.y = oldCenterY - displayH / 2;
  }
}

function handleMove(target) {
  moveTarget = target;
  moving = true;
}

function updatePlayer(delta) {
  if (!moving || !moveTarget) return;

  const centerX = player.x + player.w / 2;
  const centerY = player.y + player.h / 2;

  const dx = moveTarget.x - centerX;
  const dy = moveTarget.y - centerY;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 1) {
    moving = false;
    player.anim = 'stop';
    return;
  }

  const stepX = dx / dist * speed;
  const stepY = dy / dist * speed;

  player.x += stepX;
  player.y += stepY;

  const dir = getDirection(dx, dy);
  player.dir = dir;
  lastDir = dir;
  player.anim = 'move';
}

function getDirection(dx, dy) {
  return Math.abs(dx) > Math.abs(dy)
    ? (dx > 0 ? 'right' : 'left')
    : (dy > 0 ? 'down' : 'up');
}

function drawPlayer(delta) {
  if (!currentSkin.image) return;

  let frames, row, mirror = false;

  if (player.anim === 'move') {
    let movement = currentSkin.movement[player.dir];
    if (!movement && currentSkin.mirror) {
      if (player.dir === 'left' && currentSkin.movement.right) {
        movement = currentSkin.movement.right; mirror = true;
      }
      else if (player.dir === 'right' && currentSkin.movement.left) {
        movement = currentSkin.movement.left; mirror = true;
      }
      else if (player.dir === 'up' && currentSkin.movement.down) {
        movement = currentSkin.movement.down; mirror = true;
      }
      else if (player.dir === 'down' && currentSkin.movement.up) {
        movement = currentSkin.movement.up; mirror = true;
      }
    }
    if (movement) {
      frames = movement.count;
      row = movement.row;
    }
  } else {
    let stopping = currentSkin.stopping?.[player.dir];
    if (!stopping && currentSkin.mirror && currentSkin.stopping) {
      if (player.dir === 'left' && currentSkin.stopping.right) {
        stopping = currentSkin.stopping.right; mirror = true;
      }
      else if (player.dir === 'right' && currentSkin.stopping.left) {
        stopping = currentSkin.stopping.left; mirror = true;
      }
      else if (player.dir === 'up' && currentSkin.stopping.down) {
        stopping = currentSkin.stopping.down; mirror = true;
      }
      else if (player.dir === 'down' && currentSkin.stopping.up) {
        stopping = currentSkin.stopping.up; mirror = true;
      }
    }
    if (stopping) {
      frames = stopping.count;
      row = stopping.row;
    }
  }

  if (!frames) {
    frames = 1;
    row = currentSkin.movement.down?.row || 0;
  }

  frameTimer += delta;
  const frameTime = player.anim === 'move' ? (currentSkin.frameTime || 120) : (currentSkin.stopTime || 180);
  if (frameTimer > frameTime) {
    frameTimer = 0;
    currentFrame = (currentFrame + 1) % frames;
  }

  const sourceW = currentSkin.sw || currentSkin.w;
  const sourceH = currentSkin.sh || currentSkin.h;
  const sx = currentFrame * sourceW;
  const sy = row * sourceH;

  ctx.save();

  if (mirror) {
    ctx.translate(player.x + player.w / 2, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(
      currentSkin.image,
      sx, sy, sourceW, sourceH,
      -player.w / 2, player.y,
      player.w, player.h
    );
  } else {
    ctx.drawImage(
      currentSkin.image,
      sx, sy, sourceW, sourceH,
      player.x, player.y,
      player.w, player.h
    );
  }

  ctx.restore();
}

function gameLoop(timestamp) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();

  updatePlayer(16);
  drawPlayer(16);

  requestAnimationFrame(gameLoop);
}

function renderSkins() {
  const container = document.getElementById('skinsGrid');
  if (!container) return;

  container.innerHTML = '';

  const rarityOrder = ['no', 'default', 'constructor', 'rare', 'super_rare', 'unical', 'private', ''];

  const entries = Object.entries(skins)
    .map(([skinName, skin], idx) => ({ skinName, skin, originalIndex: idx }))
    .filter(item => playerSkins.includes(item.skinName));

  const getRarityIndex = (skin) => {
    const col = (skin.collection || 'no').toString().toLowerCase();
    const idx = rarityOrder.indexOf(col);
    return idx === -1 ? rarityOrder.length : idx;
  };

  entries.sort((a, b) => {
    const ri = getRarityIndex(a.skin);
    const rj = getRarityIndex(b.skin);
    if (ri !== rj) return ri - rj;
    return a.originalIndex - b.originalIndex;
  });

  entries.forEach(({ skinName, skin }) => {
    const div = document.createElement('div');
    div.className = 'skin-item';

    const canvas = document.createElement('canvas');
    const previewScale = Math.min(skin.drawScale, 2);
    canvas.width = skin.w * previewScale;
    canvas.height = skin.h * previewScale;
    const ctx2 = canvas.getContext('2d');

    const img = new Image();
    img.onload = () => {
      const vision = skin.vision;
      const sourceW = skin.sw || skin.w;
      const sourceH = skin.sh || skin.h;

      ctx2.drawImage(
        img,
        (vision.num - 1) * sourceW, vision.row * sourceH,
        sourceW, sourceH,
        0, 0, skin.w * previewScale, skin.h * previewScale
      );
    };
    img.src = skin.img;

    div.innerHTML = `
      <div class="skin-thumb ${skinName === currentSkinName ? 'select' : ''}"></div>
      <button class="setskin ${skinName === currentSkinName ? 'active' : ''}">
        ${skinName === currentSkinName ? 'Текущий' : 'Выбрать'}
      </button>`;

    div.querySelector('.skin-thumb').appendChild(canvas);

    const btn = div.querySelector('button');
    btn.addEventListener('click', async () => {
      if (skinName === currentSkinName) return;

      currentSkinName = skinName;
      currentSkin = skin;
      await preloadSkin(skin);

      createPlayer(currentSkin);
      frameTimer = 0;

      document.querySelectorAll('.setskin').forEach(b => {
        b.textContent = 'Выбрать';
        b.classList.remove('active');
      });
      document.querySelectorAll('.skin-thumb').forEach(t => {
        t.classList.remove('select');
      });

      btn.textContent = 'Текущий';
      btn.classList.add('active');
      div.querySelector('.skin-thumb').classList.add('select');

      updateSkinDescription(skinName);

      const Csrf = await getCsrfToken();

      try {
        await fetch('/api/user/skin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'CSRF-Token': Csrf },
          credentials: 'same-origin',
          body: JSON.stringify({ skin: skinName })
        });
      } catch (error) {
        console.error('Failed to save skin:', error);
      }
    });

    container.appendChild(div);
  });

  setTimeout(() => updateSkinDescription(currentSkinName), 0);
}




