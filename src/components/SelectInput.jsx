import Field, { controlClass } from './Field.jsx'

export default function SelectInput({ label, error, placeholder, options, ...props }) {
  return (
    <Field label={label} error={error}>
      {(control) => (
        <select {...control} {...props} className={controlClass}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
