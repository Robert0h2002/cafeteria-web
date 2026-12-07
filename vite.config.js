import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // rutas relativas para que funcione en github pages
  base: './',
})
