import BarRow from './BarRow.jsx'
import Card from './Card.jsx'

export default function ToolRankingCard({ tools }) {
  // The list arrives most used first.
  const most = tools[0]?.count

  return (
    <Card>
      <h2 className="text-xl font-bold">Most used AI tools</h2>
      <p className="font-label text-xs text-ink/60 uppercase">All use cases · hours saved per week from In use only</p>
      {tools.length === 0 ? (
        <p className="mt-6 text-ink/70">Nothing to show yet.</p>
      ) : (
        <ol className="mt-5 space-y-4">
          {tools.map(({ tool, count, hours }) => (
            <BarRow
              key={tool}
              label={tool}
              value={`${count} ${count === 1 ? 'use case' : 'use cases'} · ${hours} hours saved`}
              share={count / most}
              colour="bg-cyan"
            />
          ))}
        </ol>
      )}
    </Card>
  )
}
