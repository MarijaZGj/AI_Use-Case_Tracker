import Card from './Card.jsx'

export default function TotalHoursCard({ hours, empty }) {
  return (
    <Card className="bg-ink! text-white">
      <h2 className="text-xl font-bold">Hours saved per week</h2>
      <p className="font-label text-xs text-white/70 uppercase">In use only</p>
      {empty ? (
        <p className="mt-6 text-white/70">Nothing to show yet.</p>
      ) : (
        <p className="mt-6 font-heading text-7xl font-bold break-all text-lime">{hours}</p>
      )}
    </Card>
  )
}
