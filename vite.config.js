import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Loaded without the VITE_ prefix on purpose: the key stays on the server side.
  const key = loadEnv(mode, process.cwd(), '').SUGANDHITH_API_KEY?.trim()
  const proxy = {
    '/api': {
      target: 'https://api.sugandhith.in',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '/v1'),
      configure: (server) =>
        server.on('proxyReq', (req) => {
          req.removeHeader('origin')
          if (key) req.setHeader('Authorization', `Bearer ${key}`)
        }),
    },
  }
  return { plugins: [react()], server: { port: 5180, proxy }, preview: { proxy } }
})
