import { next, rewrite } from '@vercel/functions'
import { negotiatedFormat, resumeFormats } from './src/lib/resume-format.js'

export default function proxy(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next()
  const format = negotiatedFormat(request.headers.get('accept') ?? undefined)
  if (format === 'text/html') return next()
  return rewrite(new URL(resumeFormats[format], request.url), {
    headers: { 'Content-Type': `${format}; charset=utf-8`, Vary: 'Accept' }
  })
}
