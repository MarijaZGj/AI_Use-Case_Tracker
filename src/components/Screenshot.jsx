import { useEffect, useState } from 'react'
import { downloadScreenshot } from '../lib/screenshots.js'

// A stored screenshot as a thumbnail that opens at full size.
export default function Screenshot({ path, alt }) {
  const [loaded, setLoaded] = useState({ path: null, url: null })

  useEffect(() => {
    let cancelled = false
    let url = null
    downloadScreenshot(path)
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setLoaded({ path, url })
      })
      .catch(() => {
        if (!cancelled) setLoaded({ path, url: null })
      })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [path])

  if (loaded.path !== path) return <p className="text-sm text-ink/60">Loading image…</p>
  if (!loaded.url) return <p className="text-sm text-red-700">The image could not be shown.</p>
  return <Thumbnail url={loaded.url} alt={alt} />
}

export function Thumbnail({ url, alt }) {
  return (
    <a href={url} target="_blank" title="Open full size" className="block">
      <img src={url} alt={alt} className="max-h-48 w-full rounded-2xl border border-ink/10 bg-page object-contain" />
    </a>
  )
}
