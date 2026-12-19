import React from 'react'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

export default function ResumePage({ resume }) {
  return (
    <React.StrictMode>
      <ErrorBoundary>
        <App resume={resume} />
      </ErrorBoundary>
    </React.StrictMode>
  )
}
