import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { devApiProxyPrefix } from './src/api/config.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const backendUrl = loadEnv(mode, process.cwd()).VITE_API_BASE_URL?.trim() || 'http://localhost:8080'

  return {
    plugins: [react()],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      proxy: {
        [`${devApiProxyPrefix}/`]: {
          target: backendUrl,
          changeOrigin: true,
          rewrite: (path) => path.slice(devApiProxyPrefix.length),
        },
        '/api/ping': backendUrl,
        '/actuator/health': backendUrl,
      },
    },
  }
})
