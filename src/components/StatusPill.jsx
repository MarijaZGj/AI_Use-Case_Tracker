const colours = {
  Idea: 'bg-purple',
  Testing: 'bg-yellow',
  'In use': 'bg-lime',
  Rejected: 'bg-pink',
}

export default function StatusPill({ status }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold text-ink ${colours[status]}`}>
      {status}
    </span>
  )
}
