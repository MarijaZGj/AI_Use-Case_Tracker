import BarRow from './BarRow.jsx'
import Card from './Card.jsx'

export default function DepartmentHoursCard({ departments, empty }) {
  const largest = Math.max(...departments.map(({ hours }) => hours), 0)

  return (
    <Card>
      <h2 className="text-xl font-bold">Hours saved per week by department</h2>
      <p className="font-label text-xs text-ink/60 uppercase">In use only</p>
      {empty ? (
        <p className="mt-6 text-ink/70">Nothing to show yet.</p>
      ) : (
        <ul className="mt-5 space-y-4">
          {departments.map(({ id, name, hours }) => (
            <BarRow
              key={id}
              label={name}
              value={`${hours} hours saved`}
              share={largest ? hours / largest : 0}
              colour="bg-lime"
            />
          ))}
        </ul>
      )}
    </Card>
  )
}
