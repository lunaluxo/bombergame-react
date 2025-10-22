import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
  server: {
    port: 80,        // порт, на котором будет работать dev server
    open: true,        // автозапуск браузера при старте
    strictPort: false, // если порт занят — выбрать другой (или true, чтобы бросить ошибку)
    host: true,        // позволять подключение с любых адресов (0.0.0.0)
    https: false,      // можно включить для https
    cors: true,        // разрешить CORS запросы
    proxy: {           // пример прокси (раскомментируйте, если нужно)
      // '/api': 'http://localhost:4000'
    },
  },
  preview: {
    port: 5000,
    open: true,
  },  
})
