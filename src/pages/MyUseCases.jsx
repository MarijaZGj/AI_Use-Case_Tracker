import { Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import Card from '../components/Card.jsx'
import PageTitle from '../components/PageTitle.jsx'
import UseCaseCard from '../components/UseCaseCard.jsx'
import { deleteUseCase, listMyUseCases, setDeletionRequest } from '../lib/useCases.js'

export default function MyUseCases() {
  const { session, profile } = useAuth()
  const userId = session.user.id
  const [useCases, setUseCases] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      setUseCases(await listMyUseCases(userId))
    } catch {
      setError('Could not load your use cases. Refresh the page to try again.')
    }
  }, [userId])

  useEffect(() => {
    load()
  }, [load])

  // Runs a change, then reloads so the list always shows what the database holds.
  async function run(change, failure) {
    setBusy(true)
    setError('')
    try {
      await change()
    } catch {
      setError(failure)
    }
    await load()
    setBusy(false)
  }

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageTitle sticker={`Hello, ${profile.full_name} · ${today}`}>My use cases</PageTitle>
        <Link
          to="/my-use-cases/new"
          className="mb-8 flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1.5 pr-5 pl-1.5 font-semibold hover:bg-page"
        >
          <span className="grid size-8 place-items-center rounded-full bg-ink text-white">
            <Plus aria-hidden="true" className="size-5" />
          </span>
          New use case
        </Link>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-2xl bg-pink px-4 py-3">
          {error}
        </p>
      )}

      {useCases === null ? (
        !error && (
          <p role="status" className="text-ink/60">
            Loading…
          </p>
        )
      ) : useCases.length === 0 ? (
        <Card className="text-center text-ink/70">
          You have no use cases yet. Create the first one with “New use case”.
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {useCases.map((useCase) => (
            <li key={useCase.id} className="grid">
              <UseCaseCard
                useCase={useCase}
                isManager={profile.role === 'manager'}
                busy={busy}
                onDelete={(id) =>
                  run(() => deleteUseCase(id), 'Could not delete it. It may have been approved in the meantime.')
                }
                onRequest={(id) => run(() => setDeletionRequest(id, true), 'Could not send the request.')}
                onWithdraw={(id) => run(() => setDeletionRequest(id, false), 'Could not withdraw the request.')}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
