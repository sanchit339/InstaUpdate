import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import vercel from '@astrojs/vercel'
import node from '@astrojs/node'
import tailwindcss from '@tailwindcss/vite'

const adapter = process.env.VERCEL
  ? vercel()
  : node({ mode: 'standalone' })

const site =
  process.env.PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:4321')

export default defineConfig({
  site,
  trailingSlash: 'never',
  adapter,
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
})
