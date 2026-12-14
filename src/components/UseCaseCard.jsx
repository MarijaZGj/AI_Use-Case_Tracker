import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import Card from './Card.jsx'
import Screenshot from './Screenshot.jsx'
import StatusPill from './StatusPill.jsx'

export default function UseCaseCard({ useCase, isManager, busy, onDelete, onRequest, onWithdraw }) {
  const [confirming, setConfirming] = useState(false)
  // Once approved, an employee needs a manager to delete the entry.
  const needsManager = !isManager && Boolean(useCase.approved_at)
  const requested = needsManager && Boolean(useCase.delete_requested_at)

  async function confirm() {
    await (needsManager ? onRequest : onDelete)(useCase.id)
    setConfirming(false)
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-page px-3 py-1 font-label text-xs uppercase">{useCase.ai_tool}</span>
        <StatusPill status={useCase.status} />
        {requested && (
          <span className="rounded-full border border-ink/30 px-3 py-1 text-sm">Deletion requested</span>
        )}
      </div>
      <h2 className="text-xl font-bold break-words">{useCase.title}</h2>
      <p className="text-ink/70">
        <strong className="text-ink">{useCase.hours_saved_per_week}</strong> hours saved per week
        {' · '}
        {useCase.departments?.name}
      </p>
      {useCase.image_path && <Screenshot path={useCase.image_path} alt={`Screenshot for ${useCase.title}`} />}
      {useCase.manager_comment && (
        <p className="self-start rounded-2xl rounded-bl-sm bg-yellow px-4 py-2 text-sm break-words">
          <span className="font-semibold">Manager: </span>
          {useCase.manager_comment}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {confirming ? (
          <>
            <p className="w-full text-sm font-semibold">
              {needsManager ? 'Ask a manager to delete this use case?' : 'Delete this use case?'}
            </p>
            <Button onClick={confirm} disabled={busy}>
              {needsManager ? 'Yes, request' : 'Yes, delete'}
            </Button>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Link
              to={`/my-use-cases/${useCase.id}/edit`}
              className="rounded-full border border-ink/15 bg-white px-5 py-2.5 font-semibold hover:bg-page"
            >
              Edit
            </Link>
            {requested ? (
              <Button variant="secondary" onClick={() => onWithdraw(useCase.id)} disabled={busy}>
                Withdraw deletion request
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setConfirming(true)} disabled={busy}>
                {needsManager ? 'Request deletion' : 'Delete'}
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
