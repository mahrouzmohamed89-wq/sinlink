import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs'

const keyPath = 'C:/laragon/etc/ssl/laragon.key'
const certPath = 'C:/laragon/etc/ssl/laragon.crt'
const hasHttpsCerts = fs.existsSync(keyPath) && fs.existsSync(certPath)

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    ...(hasHttpsCerts
      ? {
          https: {
            key: fs.readFileSync(keyPath),
            cert: fs.readFileSync(certPath),
          },
        }
      : {}),
    host: '127.0.0.1',
    port: 5173,
  },
})
