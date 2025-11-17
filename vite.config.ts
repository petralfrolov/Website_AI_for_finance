import { defineConfig, loadEnv } from 'vite' // 1. Импортируй loadEnv
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

export default defineConfig(({ mode }) => { // 2. Преврати в функцию
  // 3. Загрузи .env файлы
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    css: {
      postcss: {
        plugins: [
          tailwindcss,
          autoprefixer,
        ],
      },
    },
    server: {
      proxy: {
        '/api': {
          target: env.BACKEND_PROXY_URL, // 4. Используй переменную!
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})