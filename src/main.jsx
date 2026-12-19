import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { injectSpeedInsights } from '@vercel/speed-insights'
import ResumePage from './ResumePage.jsx'
import { createResume } from './lib/resume.js'
import mediumSnapshot from '../content/medium-snapshot.json'
import './index.css'

const root = document.getElementById('root')
const initialPosts = document.getElementById('medium-posts')
const posts = initialPosts ? JSON.parse(initialPosts.textContent) : mediumSnapshot.posts
const page = <ResumePage resume={createResume(posts)} />

if (initialPosts) {
  hydrateRoot(root, page)
} else {
  createRoot(root).render(page)
}

injectSpeedInsights()
