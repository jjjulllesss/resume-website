import React, { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from './ui/button.jsx'

export default function CopyTextButton({ text, label }) {
  const [status, setStatus] = useState('')
  const timeout = useRef()

  useEffect(() => () => clearTimeout(timeout.current), [])

  async function copy() {
    clearTimeout(timeout.current)
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied!')
    } catch {
      setStatus('Copy unavailable')
    }
    timeout.current = setTimeout(() => setStatus(''), 2000)
  }

  return (
    <Button variant="outline" size="sm" onClick={copy} aria-label={label}>
      {status === 'Copied!' ? (
        <Check className="mr-2 h-4 w-4" aria-hidden="true" />
      ) : (
        <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
      )}
      <span aria-live="polite">{status || label}</span>
    </Button>
  )
}
