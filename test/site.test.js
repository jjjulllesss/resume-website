import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { preview } from 'vite'
import { resumeData } from '../data.js'
import snapshot from '../content/medium-snapshot.json' with { type: 'json' }
import proxy from '../proxy.js'
import { fetchMediumPosts, parseMediumFeed } from '../scripts/medium.js'
import { inlineJson, profileMetadata } from '../scripts/metadata.js'

let server
let url

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  url = `http://127.0.0.1:${server.httpServer.address().port}`
})

after(async () => {
  await server?.close()
})

test('the first HTML response contains the resume and metadata before hydration', async () => {
  const response = await fetch(url)
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /text\/html/)
  assert.match(response.headers.get('vary'), /\bAccept\b/i)
  const html = await response.text()
  for (const content of ['Areas of Expertise', 'Certifications', 'My Activity', 'Valtech']) {
    assert.ok(html.includes(content), content)
  }
  assert.ok(html.includes(snapshot.posts[0].title))
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
  assert.equal(schema['@type'], 'ProfilePage')
  assert.equal(schema.mainEntity['@type'], 'Person')
  assert.equal(schema.mainEntity.description, resumeData.bio)
  assert.equal(schema.mainEntity.jobTitle, resumeData.role)
  assert.deepEqual(schema.mainEntity.worksFor, { '@type': 'Organization', ...resumeData.employer })
  assert.match(html, /href="\/resume.json"/)
})

test('the sitemap includes the profile and excludes the error page', async () => {
  const response = await fetch(url + '/sitemap.xml')
  assert.equal(response.status, 200)
  const sitemap = await response.text()
  assert.match(sitemap, /<loc>https:\/\/www\.jules\.sh\/<\/loc>/)
  assert.doesNotMatch(sitemap, /<loc>[^<]*\/404(?:\.html)?<\/loc>/)
})

test('direct, legacy and negotiated resume URLs serve matching files with correct MIME', async () => {
  const cases = [
    ['/index.html.md', '/api/index', 'text/markdown'],
    ['/llms.txt', '/api/llms-txt', 'text/markdown'],
    ['/resume.json', null, 'application/json']
  ]
  for (const [path, legacyPath, mime] of cases) {
    const direct = await fetch(url + path)
    assert.equal(direct.status, 200)
    assert.ok(direct.headers.get('content-type').startsWith(mime))
    const body = await direct.text()
    assert.ok(body.includes(resumeData.name))
    if (path === '/llms.txt') assert.match(body, /\/resume\.json/)
    if (legacyPath) assert.equal(await (await fetch(url + legacyPath)).text(), body)

    if (path === '/llms.txt') continue
    for (const route of ['/', '/index.html']) {
      const negotiated = await fetch(url + route, { headers: { Accept: `${mime}, text/html;q=0.5` } })
      assert.ok(negotiated.headers.get('content-type').startsWith(mime))
      assert.match(negotiated.headers.get('vary'), /\bAccept\b/i)
      assert.equal(await negotiated.text(), body)
    }
  }

  const markdown = await (await fetch(url + '/index.html.md')).text()
  const json = await (await fetch(url + '/resume.json')).json()
  assert.equal(json.bio, resumeData.bio)
  assert.ok(markdown.includes(json.bio))
  for (const post of snapshot.posts) {
    assert.ok(json.activities.some(activity => activity.link === post.link))
    assert.ok(markdown.includes(post.link))
  }
  const head = await fetch(url + '/resume.json', { method: 'HEAD' })
  assert.equal(await head.text(), '')
  assert.match(head.headers.get('content-type'), /application\/json/)
})

test('Vercel proxy honors media preferences and leaves explicit HTML requests alone', () => {
  const cases = [
    ['*/*', null],
    ['text/markdown;q=0,text/html', null],
    ['text/markdown;q=0.2,text/html;q=0.8', null],
    ['text/html;q=0.2,text/markdown;q=0.8', '/index.html.md'],
    ['application/json', '/resume.json']
  ]
  for (const [accept, destination] of cases) {
    const result = proxy(new Request('https://www.jules.sh/index.html', { headers: { accept } }))
    if (destination) {
      assert.equal(new URL(result.headers.get('x-middleware-rewrite')).pathname, destination)
      assert.equal(result.headers.get('vary'), 'Accept')
    } else {
      assert.equal(result.headers.get('x-middleware-next'), '1')
    }
  }
})

test('malformed, unsafe, and unavailable Medium feeds are handled without trusting markup', async () => {
  assert.throws(() => parseMediumFeed('<rss>broken'), /Invalid Medium RSS/)
  assert.throws(() => parseMediumFeed('<!DOCTYPE rss><rss><channel/></rss>'), /Invalid Medium RSS/)
  assert.throws(() => parseMediumFeed('<rss><channel><item><title>X</title><link>javascript:alert(1)</link></item></channel></rss>'), /no valid items/)
  await assert.rejects(() => fetchMediumPosts('test', async () => new Response(null, { status: 503 })), /HTTP 503/)

  const [post] = parseMediumFeed(`<rss><channel><item>
    <title>My article</title>
    <link>https://medium.com/@test/my-article?source=rss</link>
    <pubDate>Wed, 26 Nov 2025 03:32:07 GMT</pubDate>
    <description><![CDATA[<p>A <strong>summary</strong>.</p>]]></description>
  </item></channel></rss>`)
  assert.equal(post.link, 'https://medium.com/@test/my-article')
  assert.equal(post.details, 'A summary.')
  assert.equal(post.date, '2025-11-26T03:32:07.000Z')
})

test('data used in metadata and inline JSON is escaped', () => {
  const text = '</script><img src=x onerror=alert(1)>'
  assert.ok(!inlineJson({ text }).includes('<'))
  assert.equal(JSON.parse(inlineJson({ text })).text, text)
  const metadata = profileMetadata({ ...resumeData, bio: '"<script>' })
  assert.match(metadata, /content="&quot;&lt;script&gt;"/)
})
