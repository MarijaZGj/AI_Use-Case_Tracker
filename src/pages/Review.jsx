import { useCallback, useEffect, useState } from 'react'
import Card from '../components/Card.jsx'
import PageTitle from '../components/PageTitle.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import SelectInput from '../components/SelectInput.jsx'
import { STATUSES, filterUseCases, noFilters } from '../lib/review.js'
import {
  confirmDeletion,
  listAllUseCases,
  listDepartments,
  setDeletionRequest,
  updateUseCase,
} from '../lib/useCases.js'

export default function Review() {
  const [useCases, setUseCases] = useState(null)
  const [departments, setDepartments] = useState([])
  const [filters, setFilters] = useState(noFilters)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const [rows, names] = await Promise.all([listAllUseCases(), listDepartments()])
      setDepartments(names)
      setUseCases(rows)
    } catch {
      setError('Could not load the use cases. Refresh the page to try again.')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Runs a change, then reloads so the list always shows what the database holds.
  async function run(change, success, failure) {
    setBusy(true)
    setError('')
    setNotice('')
    let done = true
    try {
      await change()
      setNotice(success)
    } catch {
      done = false
      setError(failure)
    }
    await load()
    setBusy(false)
    return done
  }

  const setFilter = (name, value) => {
    setNotice('')
    setFilters((current) => ({ ...current, [name]: value }))
  }
  const shown = useCases && filterUseCases(useCases, filters)

  return (
    <>
      <PageTitle sticker="Manager">Review</PageTitle>

      {error && (
        <p role="alert" className="mb-4 rounded-2xl bg-pink px-4 py-3">
          {error}
        </p>
      )}
      <p role="status" className={notice ? 'mb-4 rounded-2xl bg-lime px-4 py-3' : 'sr-only'}>
        {notice}
      </p>

      {useCases === null ? (
        !error && <p className="text-ink/60">Loading…</p>
      ) : (
        <>
          <div className="mb-4 grid gap-4 sm:grid-cols-3 sm:items-end">
            <SelectInput
              label="Filter by status"
              placeholder="All statuses"
              options={STATUSES.map((status) => ({ value: status, label: status }))}
              value={filters.status}
              onChange={(event) => setFilter('status', event.target.value)}
            />
            <SelectInput
              label="Filter by department"
              placeholder="All departments"
              options={departments.map(({ id, name }) => ({ value: id, label: name }))}
              value={filters.departmentId}
              onChange={(event) => setFilter('departmentId', event.target.value)}
            />
            <label className="flex items-center gap-2 py-3 font-semibold">
              <input
                type="checkbox"
                className="size-5 accent-ink"
                checked={filters.requestsOnly}
                onChange={(event) => setFilter('requestsOnly', event.target.checked)}
              />
              Deletion requests only
            </label>
          </div>
          <p className="mb-4 font-label text-xs text-ink/60 uppercase">
            {shown.length} of {useCases.length} use cases
          </p>

          {shown.length === 0 ? (
            <Card className="text-center text-ink/70">
              {useCases.length === 0 ? 'No use cases yet.' : 'No use cases match these filters.'}
            </Card>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {shown.map((useCase) => (
                <li key={useCase.id} className="grid min-w-0">
                  <ReviewCard
                    useCase={useCase}
                    busy={busy}
                    onSave={(id, changes) =>
                      run(() => updateUseCase(id, changes), 'Saved.', 'Could not save. It may have been deleted.')
                    }
                    onConfirmDeletion={(id) =>
                      run(
                        () => confirmDeletion(id),
                        'Deleted.',
                        'Could not delete it. The request may have been withdrawn.',
                      )
                    }
                    onDecline={(id) =>
                      run(() => setDeletionRequest(id, false), 'Request declined.', 'Could not decline the request.')
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}
