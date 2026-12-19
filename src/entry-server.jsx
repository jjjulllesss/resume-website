import React from 'react'
import { renderToString } from 'react-dom/server'
import ResumePage from './ResumePage.jsx'

export function render(resume) {
  return renderToString(<ResumePage resume={resume} />)
}
