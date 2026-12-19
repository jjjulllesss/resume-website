import { siteUrl } from '../src/lib/resume.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => entities[char])

export function inlineJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

export function profileMetadata({ name, role, bio, profileImage, socialLinks, employer }) {
  const title = `${name} | ${role}`
  const image = new URL(profileImage, siteUrl).href
  const portraitAlt = `Portrait of ${name}`
  const sameAs = socialLinks.map(({ url }) => url).filter(url => url.startsWith('https:'))
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: siteUrl,
    name: `${name} – Resume`,
    inLanguage: 'en',
    mainEntity: {
      '@type': 'Person',
      '@id': `${siteUrl}#jules-mermet-husson`,
      name,
      jobTitle: role,
      description: bio,
      url: siteUrl,
      image,
      sameAs,
      ...(employer && { worksFor: { '@type': 'Organization', ...employer } })
    }
  }

  return `<title>${escapeHtml(title)}</title>
    <link rel="canonical" href="${siteUrl}">
    <link rel="alternate" type="text/markdown" href="/index.html.md" title="Resume in Markdown">
    <link rel="alternate" type="application/json" href="/resume.json" title="Resume in JSON">
    <link rel="help" type="text/markdown" href="/llms.txt" title="Site guide for AI agents">
    <meta name="title" content="${escapeHtml(name)}">
    <meta name="description" content="${escapeHtml(bio)}">
    <meta name="author" content="${escapeHtml(name)}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${siteUrl}">
    <meta property="og:image" content="${escapeHtml(image)}">
    <meta property="og:image:alt" content="${escapeHtml(portraitAlt)}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(bio)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="${escapeHtml(image)}">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(bio)}">
    <script type="application/ld+json">${inlineJson(schema)}</script>`
}
