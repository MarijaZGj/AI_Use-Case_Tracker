import Field, { controlClass } from './Field.jsx'

export default function TextArea({ label, error, ...props }) {
  return (
    <Field label={label} error={error}>
      {(control) => <textarea rows={5} {...control} {...props} className={controlClass} />}
    </Field>
  )
}
