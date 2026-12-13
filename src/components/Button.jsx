const variants = {
  primary: 'bg-ink text-white hover:bg-ink/85',
  secondary: 'border border-ink/15 bg-white text-ink hover:bg-page',
}

export default function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`rounded-full px-5 py-2.5 font-semibold transition disabled:cursor-wait disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
