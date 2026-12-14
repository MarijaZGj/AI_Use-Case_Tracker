import Card from './Card.jsx'

const colours = {
  Idea: ['stroke-purple', 'bg-purple'],
  Testing: ['stroke-yellow', 'bg-yellow'],
  'In use': ['stroke-lime', 'bg-lime'],
  Rejected: ['stroke-pink', 'bg-pink'],
}

const GAP = 1 // out of the ring's length of 100

export default function StatusCountCard({ counts }) {
  const total = counts.reduce((sum, { count }) => sum + count, 0)
  let start = 0

  return (
    <Card>
      <h2 className="text-xl font-bold">Use cases by status</h2>
      <p className="font-label text-xs text-ink/60 uppercase">All use cases</p>
      {total === 0 ? (
        <p className="mt-6 text-ink/70">Nothing to show yet.</p>
      ) : (
        <>
          {/* The ring only illustrates the list below it, which holds the numbers. */}
          <svg viewBox="0 0 200 110" aria-hidden="true" className="mx-auto mt-4 w-full max-w-64">
            {counts.map(({ status, count }) => {
              const length = (count / total) * 100
              const offset = start
              start += length
              if (!count) return null
              return (
                <path
                  key={status}
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  pathLength="100"
                  fill="none"
                  strokeWidth="24"
                  strokeDasharray={`${Math.max(length - GAP, 0.5)} 200`}
                  strokeDashoffset={-offset}
                  className={colours[status][0]}
                />
              )
            })}
            <text x="100" y="100" textAnchor="middle" className="fill-ink font-heading text-3xl font-bold">
              {total}
            </text>
          </svg>
          <ul className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2">
            {counts.map(({ status, count }) => (
              <li key={status} className="flex items-center gap-2">
                <span aria-hidden="true" className={`size-3 rounded-full ${colours[status][1]}`} />
                {status}
                <strong className="ml-auto">{count}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}
