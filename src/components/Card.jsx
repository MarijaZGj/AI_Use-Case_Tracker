export default function Card({ className = '', ...props }) {
  return <div className={`rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 ${className}`} {...props} />
}
