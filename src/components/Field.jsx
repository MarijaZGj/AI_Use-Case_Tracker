import { useId } from 'react'

export const controlClass =
  'w-full rounded-2xl border border-ink/15 bg-page px-4 py-2.5 outline-none focus:border-ink focus:bg-white aria-invalid:border-red-600'

// Label and error message around a form control.
export default function Field({ label, error, children }) {
  const id = useId()
  const control = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children(control)}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
