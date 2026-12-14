import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ImageField from '../components/ImageField.jsx'
import PageTitle from '../components/PageTitle.jsx'
import SelectInput from '../components/SelectInput.jsx'
import TextArea from '../components/TextArea.jsx'
import TextInput from '../components/TextInput.jsx'
import { imageProblem, removeScreenshot, uploadScreenshot } from '../lib/screenshots.js'
import { AI_TOOLS, emptyValues, toRecord, toValues, validate } from '../lib/useCaseForm.js'
import { createUseCase, getMyUseCase, listDepartments, updateUseCase } from '../lib/useCases.js'

const backLink = (
  <Link to="/my-use-cases" className="font-semibold underline">
    Back to My use cases
  </Link>
)

// Uploads an image and runs the save that points to it. A failed save leaves no unused file.
async function saveWithImage(userId, useCaseId, file, save) {
  const path = await uploadScreenshot(userId, useCaseId, file)
  try {
    await save(path)
  } catch (error) {
    await removeScreenshot(path)
    throw error
  }
}

export default function UseCaseEditor() {
  const { id } = useParams()
  // A fresh form for each entry.
  return <Editor key={id ?? 'new'} id={id} />
}

function Editor({ id }) {
  const { session, profile } = useAuth()
  const userId = session.user.id
  const navigate = useNavigate()
  const imageFailed = useLocation().state?.imageFailed

  const [departments, setDepartments] = useState(null)
  const [values, setValues] = useState(emptyValues)
  const [status, setStatus] = useState(null)
  const [loadProblem, setLoadProblem] = useState('')
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState(false)
  const [savedPath, setSavedPath] = useState(null)
  const [file, setFile] = useState(null)
  const [removed, setRemoved] = useState(false)
  const [imageError, setImageError] = useState('')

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
          setSavedPath(existing.image_path ?? null)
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
      if (id) await saveChanges()
      else if (!(await create())) return
      navigate('/my-use-cases')
    } catch {
      setSaveError('Could not save. What you typed is still here, so you can try again.')
      setBusy(false)
    }
  }

  async function saveChanges() {
    const record = toRecord(values)
    if (file) {
      await saveWithImage(userId, id, file, (path) => updateUseCase(id, { ...record, image_path: path }))
    } else {
      await updateUseCase(id, removed ? { ...record, image_path: null } : record)
    }
    // The old file goes only once nothing points to it.
    if (savedPath && (file || removed)) await removeScreenshot(savedPath)
  }

  // The entry is saved first, because the image is stored in its folder.
  async function create() {
    const created = await createUseCase(toRecord(values), userId)
    if (!file) return true
    try {
      await saveWithImage(userId, created.id, file, (path) => updateUseCase(created.id, { image_path: path }))
      return true
    } catch {
      // Continue on the saved entry, so saving again does not create a duplicate.
      navigate(`/my-use-cases/${created.id}/edit`, { replace: true, state: { imageFailed: true } })
      return false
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
          {imageFailed && (
            <p role="alert" className="mb-5 rounded-2xl bg-pink px-4 py-3 text-sm">
              Your use case was saved, but the image could not be uploaded. Choose it again and save.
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
            <ImageField
              savedPath={savedPath}
              file={file}
              removed={removed}
              error={imageError}
              onPick={(picked) => {
                const problem = imageProblem(picked)
                setImageError(problem)
                setFile(problem ? null : picked)
              }}
              onClear={() => {
                setImageError('')
                if (file) setFile(null)
                else setRemoved(true)
              }}
            />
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
