import { useEffect, useState } from 'react'
import Button from './Button.jsx'
import Field, { controlClass } from './Field.jsx'
import Screenshot, { Thumbnail } from './Screenshot.jsx'
import { IMAGE_TYPES } from '../lib/screenshots.js'

// Picks one image and previews it. Nothing is uploaded until the form is saved.
export default function ImageField({ savedPath, file, removed, error, onPick, onClear }) {
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const showSaved = !file && !removed && savedPath

  return (
    <div className="space-y-2">
      <Field label="Screenshot (optional, PNG, JPEG or WebP, up to 2 MB)" error={error}>
        {(control) => (
          <input
            {...control}
            type="file"
            accept={Object.keys(IMAGE_TYPES).join(',')}
            className={controlClass}
            onChange={(event) => {
              const picked = event.target.files[0]
              // Cleared so that the same file can be picked again.
              event.target.value = ''
              if (picked) onPick(picked)
            }}
          />
        )}
      </Field>
      {preview && <Thumbnail url={preview} alt="New screenshot" />}
      {showSaved && <Screenshot path={savedPath} alt="Current screenshot" />}
      {(file || showSaved) && (
        <Button variant="secondary" onClick={onClear}>
          {file ? 'Discard new image' : 'Remove image'}
        </Button>
      )}
      {removed && !file && savedPath && <p className="text-sm text-ink/70">The image is removed when you save.</p>}
    </div>
  )
}
