import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

export default function TextInput({ label, error, type, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const Icon = visible ? EyeOff : Eye
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-2xl border border-ink/15 bg-page py-2.5 pl-4 outline-none focus:border-ink focus:bg-white aria-invalid:border-red-600 ${isPassword ? 'pr-12' : 'pr-4'}`}
          {...props}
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
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
