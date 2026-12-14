import { useState } from 'react'
import { COMMENT_LIMIT, STATUSES, reviewChanges } from '../lib/review.js'
import Button from './Button.jsx'
import Card from './Card.jsx'
import Screenshot from './Screenshot.jsx'
import SelectInput from './SelectInput.jsx'
import StatusPill from './StatusPill.jsx'
import TextArea from './TextArea.jsx'

const statusOptions = STATUSES.map((status) => ({ value: status, label: status }))

export default function ReviewCard({ useCase, busy, onSave, onConfirmDeletion, onDecline }) {
  // null until the manager touches the field, so it keeps following the database.
  const [status, setStatus] = useState(null)
  const [comment, setComment] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const commentValue = comment ?? useCase.manager_comment ?? ''
  const length = commentValue.trim().length
  const tooLong = length > COMMENT_LIMIT
  const changes = reviewChanges(useCase, { status, comment })
  const requested = Boolean(useCase.delete_requested_at)
  const author = useCase.profiles?.full_name || 'Unknown author'
  const created = new Date(useCase.created_at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  async function save(event) {
    event.preventDefault()
    if (tooLong || Object.keys(changes).length === 0) return
    // On failure the drafts are kept, so nothing typed is lost.
    if (await onSave(useCase.id, changes)) {
      setStatus(null)
      setComment(null)
    }
  }

  async function confirmDeletion() {
    await onConfirmDeletion(useCase.id)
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
      <div>
        <h2 className="text-xl font-bold break-words">{useCase.title}</h2>
        <p className="text-sm text-ink/60">
          {author} · {created}
        </p>
      </div>
      <p className="break-words whitespace-pre-line">{useCase.problem}</p>
      <p className="text-ink/70">
        <strong className="text-ink">{useCase.hours_saved_per_week}</strong> hours saved per week
        {' · '}
        {useCase.departments?.name}
      </p>

      {useCase.image_path && <Screenshot path={useCase.image_path} alt={`Screenshot for ${useCase.title}`} />}
      {requested && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-pink/40 p-4">
          <p className="w-full text-sm font-semibold">
            {confirming ? 'Delete this use case for good?' : 'The author asks to delete this use case.'}
          </p>
          {confirming ? (
            <>
              <Button onClick={confirmDeletion} disabled={busy}>
                Yes, delete
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setConfirming(true)} disabled={busy}>
                Confirm deletion
              </Button>
              <Button variant="secondary" onClick={() => onDecline(useCase.id)} disabled={busy}>
                Decline
              </Button>
            </>
          )}
        </div>
      )}

      <form onSubmit={save} className="mt-auto flex flex-col gap-3 border-t border-ink/10 pt-4">
        <SelectInput
          label="Status"
          options={statusOptions}
          value={status ?? useCase.status}
          onChange={(event) => setStatus(event.target.value)}
        />
        <div>
          <TextArea
            label="Comment"
            rows={3}
            value={commentValue}
            onChange={(event) => setComment(event.target.value)}
            error={tooLong ? `Use at most ${COMMENT_LIMIT} characters.` : undefined}
          />
          <p className="mt-1 text-right font-label text-xs text-ink/60">
            {length} / {COMMENT_LIMIT}
          </p>
        </div>
        <Button type="submit" className="self-start" disabled={busy || tooLong || Object.keys(changes).length === 0}>
          Save
        </Button>
      </form>
    </Card>
  )
}
