import { useState } from 'react'
import pySource from '../../extracted/Wifi-Hacking-master/Wifi-Hacking.py?raw'

export default function Codes() {
  const [copied, setCopied] = useState(false)
  const lines = pySource.split('\n')

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(pySource)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  const download = () => {
    const blob = new Blob([pySource], { type: 'text/x-python' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'Wifi-Hacking.py'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="codes">
      <div className="codes-bar">
        <span className="codes-file">Wifi-Hacking.py</span>
        <span className="codes-meta">{lines.length} lines — the original, unmodified</span>
        <button className="copy-btn" onClick={copyAll}>{copied ? 'Copied' : 'Copy all'}</button>
        <button className="copy-btn ghost" onClick={download}>Download</button>
      </div>
      <div className="codes-body">
        {lines.map((l, i) => (
          <div key={i} className="codes-row">
            <span className="codes-ln">{i + 1}</span>
            <pre className="codes-code">{l}</pre>
          </div>
        ))}
      </div>
    </div>
  )
}
