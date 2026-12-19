import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { negotiatedFormat, resumeFormats } from '../src/lib/resume-format.js'

const paths = new Map([
  ['/index.html.md', ['/index.html.md', 'text/markdown']],
  ['/llms.txt', ['/llms.txt', 'text/markdown']],
  ['/resume.json', ['/resume.json', 'application/json']],
  ['/api/index', ['/index.html.md', 'text/markdown']],
  ['/api/llms-txt', ['/llms.txt', 'text/markdown']]
])

export function previewRoutes() {
  return {
    name: 'resume-preview-routes',
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const path = new URL(req.url, 'http://localhost').pathname

        let route = paths.get(path)
        if (path === '/' || path === '/index.html') {
          res.setHeader('Vary', 'Accept')
          const format = negotiatedFormat(req.headers.accept)
          if (format !== 'text/html') route = [resumeFormats[format], format]
        }
        if (!route) return next()

        const [file, type] = route
        try {
          const content = await readFile(join(server.config.root, server.config.build.outDir, file))
          res.setHeader('Content-Type', `${type}; charset=utf-8`)
          res.setHeader('Content-Length', content.length)
          res.end(req.method === 'HEAD' ? undefined : content)
        } catch (error) {
          next(error)
        }
      })
    }
  }
}
