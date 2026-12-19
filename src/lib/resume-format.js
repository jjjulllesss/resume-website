import Negotiator from 'negotiator'

export const resumeFormats = {
  'text/html': '/index.html',
  'text/markdown': '/index.html.md',
  'application/json': '/resume.json'
}

export function negotiatedFormat(accept) {
  const types = Object.keys(resumeFormats)
  // Prefer HTML for a missing or wildcard-only Accept header.
  return new Negotiator({ headers: { accept } }).mediaType(types) ?? 'text/html'
}
