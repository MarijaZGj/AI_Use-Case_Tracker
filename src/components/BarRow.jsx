// A label, its value as text, and a bar showing how it compares with the largest one.
export default function BarRow({ label, value, share, colour }) {
  return (
    <li>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="min-w-0 font-semibold break-words">{label}</span>
        <span className="text-sm text-ink/70">{value}</span>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-3 rounded-full bg-page">
        <div className={`h-full rounded-full ${colour}`} style={{ width: `${share * 100}%` }} />
      </div>
    </li>
  )
}
