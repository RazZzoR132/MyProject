import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base: './' — относительные пути к ассетам, чтобы сайт корректно
// открывался на GitHub Pages по адресу username.github.io/repo-name/
// вместе с HashRouter (маршруты вида #/video и т.д.)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
})
