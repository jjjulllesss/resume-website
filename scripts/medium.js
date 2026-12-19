import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { XMLParser, XMLValidator } from 'fast-xml-parser'
import snapshot from '../content/medium-snapshot.json' with { type: 'json' }

const parser = new XMLParser({ processEntities: false, parseTagValue: false })
const cacheFile = new URL('../.cache/medium.json', import.meta.url)
const freshFor = 6 * 60 * 60 * 1000

export function parseMediumFeed(xml) {
  if (/<!DOCTYPE/i.test(xml) || XMLValidator.validate(xml) !== true) {
    throw new Error('Invalid Medium RSS document')
  }
  const channel = parser.parse(xml).rss?.channel
  if (!channel) throw new Error('Medium did not return an RSS channel')

  const posts = []
  for (const item of [channel.item ?? []].flat()) {
    if (typeof item.title !== 'string' || typeof item.link !== 'string') continue
    const timestamp = Date.parse(item.pubDate)
    const link = URL.parse(item.link)
    if (!item.title.trim() || !Number.isFinite(timestamp) || link?.protocol !== 'https:') continue
    link.searchParams.delete('source')
    const body = item.description || item['content:encoded'] || ''
    const firstParagraph = typeof body === 'string' ? body.match(/<p\b[^>]*>(.*?)<\/p>/s)?.[1] ?? '' : ''
    const summary = firstParagraph.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

    posts.push({
      type: 'blog-post',
      title: item.title.trim(),
      ...(summary && { details: summary.length > 150 ? summary.slice(0, 150).trimEnd() + '…' : summary }),
      date: new Date(timestamp).toISOString(),
      link: link.href
    })
  }
  if (channel.item && posts.length === 0) throw new Error('Medium RSS contains no valid items')
  return posts.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)
}

async function readCache() {
  try {
    return JSON.parse(await readFile(cacheFile, 'utf8'))
  } catch {
    return null
  }
}

export async function fetchMediumPosts(username, fetchFeed = fetch) {
  const response = await fetchFeed(`https://medium.com/feed/@${encodeURIComponent(username)}`, {
    signal: AbortSignal.timeout(6000),
    headers: { Accept: 'application/rss+xml, application/xml' }
  })
  if (!response.ok) throw new Error(`Medium RSS responded with HTTP ${response.status}`)
  return parseMediumFeed(await response.text())
}

export async function loadMediumPosts(username) {
  if (!username) return []
  const fallback = snapshot.username === username ? snapshot.posts : []
  if (process.env.MEDIUM_OFFLINE === '1') return fallback

  const cached = await readCache()
  const matchingCache = cached?.username === username && Array.isArray(cached.posts) ? cached : null
  if (matchingCache && Date.now() - matchingCache.fetchedAt < freshFor) return matchingCache.posts

  try {
    const posts = await fetchMediumPosts(username)
    try {
      await mkdir(new URL('.', cacheFile), { recursive: true })
      const temporaryFile = new URL(`medium-${process.pid}.json`, cacheFile)
      await writeFile(temporaryFile, JSON.stringify({ username, fetchedAt: Date.now(), posts }))
      await rename(temporaryFile, cacheFile)
    } catch (error) {
      console.warn(`Medium cache could not be written: ${error.message}`)
    }
    return posts
  } catch (error) {
    console.warn(`Medium RSS unavailable, using saved posts: ${error.message}`)
    return matchingCache?.posts ?? fallback
  }
}
