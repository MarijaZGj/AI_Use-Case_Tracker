import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import Field, { controlClass } from './Field.jsx'

export default function TextInput({ label, error, type, ...props }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const Icon = visible ? EyeOff : Eye
  return (
    <Field label={label} error={error}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            {...props}
            type={isPassword && visible ? 'text' : type}
            className={`${controlClass} ${isPassword ? 'pr-12' : ''}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-2 my-auto grid size-8 cursor-pointer place-items-center rounded-full text-ink/60 hover:text-ink"
            >
              <Icon aria-hidden="true" className="size-5" />
            </button>
          )}
        </div>
      )}
    </Field>
  )
}
