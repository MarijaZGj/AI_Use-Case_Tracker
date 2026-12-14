import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import PageTitle from '../components/PageTitle.jsx'
import SelectInput from '../components/SelectInput.jsx'
import TextArea from '../components/TextArea.jsx'
import TextInput from '../components/TextInput.jsx'
import { AI_TOOLS, emptyValues, toRecord, toValues, validate } from '../lib/useCaseForm.js'
import { createUseCase, getMyUseCase, listDepartments, updateUseCase } from '../lib/useCases.js'

const backLink = (
  <Link to="/my-use-cases" className="font-semibold underline">
    Back to My use cases
  </Link>
)

export default function UseCaseEditor() {
  const { id } = useParams()
  // A fresh form for each entry.
  return <Editor key={id ?? 'new'} id={id} />
}

function Editor({ id }) {
  const { session, profile } = useAuth()
  const userId = session.user.id
  const navigate = useNavigate()

  const [departments, setDepartments] = useState(null)
  const [values, setValues] = useState(emptyValues)
  const [status, setStatus] = useState(null)
  const [loadProblem, setLoadProblem] = useState('')
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [list, existing] = await Promise.all([
          listDepartments(),
          id ? getMyUseCase(id, userId) : null,
        ])
        if (cancelled) return
        if (id && !existing) {
          setLoadProblem('This use case does not exist, or it is not yours.')
          return
        }
        if (existing) {
          setValues(toValues(existing))
          setStatus(existing.status)
        }
        setDepartments(list)
      } catch {
        if (!cancelled) setLoadProblem('Could not load the form. Refresh the page to try again.')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id, userId])

  const bind = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (e) => setValues((current) => ({ ...current, [name]: e.target.value })),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setSaveError('')
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      if (id) await updateUseCase(id, toRecord(values))
      else await createUseCase(toRecord(values), userId)
      navigate('/my-use-cases')
    } catch {
      setSaveError('Could not save. What you typed is still here, so you can try again.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle sticker={id ? 'Edit' : 'New'}>{id ? 'Edit use case' : 'New use case'}</PageTitle>

      {loadProblem ? (
        <Card>
          <p role="alert" className="mb-3">
            {loadProblem}
          </p>
          {backLink}
        </Card>
      ) : departments === null ? (
        <p role="status" className="text-ink/60">
          Loading…
        </p>
      ) : (
        <Card>
          {status === 'In use' && profile.role !== 'manager' && (
            <p className="mb-5 rounded-2xl bg-yellow px-4 py-3 text-sm">
              This use case is <strong>In use</strong>. Saving changes sends it back to{' '}
              <strong>Testing</strong> until a manager approves it again.
            </p>
          )}
          {status === 'Testing' && profile.role !== 'manager' && (
            <p className="mb-5 rounded-2xl bg-yellow px-4 py-3 text-sm">
              This use case is in <strong>Testing</strong>. Your changes stay in Testing for a manager to
              approve.
            </p>
          )}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <TextInput label="Title" {...bind('title')} />
            <TextArea label="Problem it solves" {...bind('problem')} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                label="AI tool used"
                placeholder="Choose a tool"
                options={AI_TOOLS.map((tool) => ({ value: tool, label: tool }))}
                {...bind('aiTool')}
              />
              <SelectInput
                label="Department"
                placeholder="Choose a department"
                options={departments.map((d) => ({ value: d.id, label: d.name }))}
                {...bind('departmentId')}
              />
            </div>
            <TextInput label="Hours saved per week" type="number" min="0" step="any" inputMode="decimal" {...bind('hours')} />
            {saveError && (
              <p role="alert" className="text-sm text-red-700">
                {saveError}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <Button type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save'}
              </Button>
              {backLink}
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
