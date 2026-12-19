import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { join } from 'path'
import Sitemap from 'vite-plugin-sitemap'
import { resumeData } from './data.js'
import { profileMetadata } from './scripts/metadata.js'
import { previewRoutes } from './scripts/preview-routes.js'
import { siteUrl } from './src/lib/resume.js'

export default defineConfig({
  plugins: [
    react(),
    previewRoutes(),
    {
      name: 'resume-metadata',
      transformIndexHtml(html) {
        return html.replace('<!-- profile metadata -->', () => profileMetadata(resumeData))
      }
    },
    Sitemap({
      hostname: new URL(siteUrl).origin,
      dynamicRoutes: [],
      exclude: ['/404'],
      generateRobotsTxt: false
    })
  ],
  resolve: {
    alias: {
      '@': join(process.cwd(), 'src'),
    }
  },
  base: '/',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: './index.html',
      },
    },
  },
})
