import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { resumeData } from '../data.js'
import { generateLLMSTxt, generateMarkdown } from '../src/lib/markdown-generator.js'
import { createResume } from '../src/lib/resume.js'
import { fetchMediumPosts, loadMediumPosts } from './medium.js'
import { inlineJson } from './metadata.js'

const username = resumeData.mediumUsername
if (process.argv.includes('--refresh-medium')) {
  const posts = await fetchMediumPosts(username)
  await writeFile(new URL('../content/medium-snapshot.json', import.meta.url),
    JSON.stringify({ username, posts }, null, 2) + '\n')
  console.log(`Saved ${posts.length} Medium articles`)
} else {
  const [posts] = await Promise.all([
    loadMediumPosts(username),
    build({
      configFile: false,
      publicDir: false,
      build: { ssr: 'src/entry-server.jsx', outDir: '.cache/ssr', emptyOutDir: true }
    })
  ])
  const { render } = await import('../.cache/ssr/entry-server.js')
  const resume = createResume(posts)
  const output = new URL('../dist/', import.meta.url)
  const index = new URL('index.html', output)
  const template = await readFile(index, 'utf8')
  const placeholder = '<div id="root"></div>'
  if (!template.includes(placeholder)) throw new Error('Missing React root in the generated HTML')

  await Promise.all([
    writeFile(index, template
      .replace(placeholder, () => `<div id="root">${render(resume)}</div>`)
      .replace('</body>', () => `<script type="application/json" id="medium-posts">${inlineJson(posts)}</script>\n</body>`)),
    writeFile(new URL('index.html.md', output), generateMarkdown(resume) + '\n'),
    writeFile(new URL('resume.json', output), JSON.stringify(resume, null, 2) + '\n'),
    writeFile(new URL('llms.txt', output), generateLLMSTxt(resume) + '\n')
  ])
}
