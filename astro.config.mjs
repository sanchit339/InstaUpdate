import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
import node from '@astrojs/node'
import tailwindcss from '@tailwindcss/vite'

const adapter = process.env.VERCEL
  ? vercel()
  : node({ mode: 'standalone' })

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'http://localhost:4321',
  trailingSlash: 'never',
  adapter,
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
})
