import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import MyUseCases from '../src/pages/MyUseCases.jsx'
import UseCaseEditor from '../src/pages/UseCaseEditor.jsx'

// A stand-in for the database and storage that records what was done, in order.
const fake = vi.hoisted(() => ({ rows: [], log: [], uploadFails: false }))

vi.mock('../src/auth/AuthProvider.jsx', () => ({
  useAuth: () => ({ session: { user: { id: 'me' } }, profile: { full_name: 'Test Person', role: 'employee' } }),
}))

vi.mock('../src/lib/supabase.js', () => ({
  supabase: {
    storage: {
      from: () => ({
        upload: async (path) => {
          fake.log.push(['upload', path])
          return { error: fake.uploadFails ? new Error('offline') : null }
        },
        remove: async ([path]) => (fake.log.push(['remove', path]), { error: null }),
        download: async () => ({ data: new Blob(), error: null }),
      }),
    },
    from: (table) => {
      const query = { action: 'select', filters: {} }
      const run = () => {
        if (table === 'departments') return [{ id: 'd1', name: 'Sales' }]
        const matches = fake.rows.filter((row) =>
          Object.entries(query.filters).every(([column, value]) => row[column] === value),
        )
        if (query.action !== 'select') fake.log.push([query.action, query.payload])
        if (query.action === 'insert') {
          const row = { id: 'new', status: 'Idea', departments: { name: 'Sales' }, ...query.payload }
          fake.rows.push(row)
          return row
        }
        if (query.action === 'update') matches.forEach((row) => Object.assign(row, query.payload))
        if (query.action === 'delete') fake.rows = fake.rows.filter((row) => !matches.includes(row))
        return query.one ? (matches[0] ?? null) : matches
      }
      const builder = {
        select: () => builder,
        order: () => builder,
        eq: (column, value) => ((query.filters[column] = value), builder),
        insert: (payload) => (Object.assign(query, { action: 'insert', payload }), builder),
        update: (payload) => (Object.assign(query, { action: 'update', payload }), builder),
        delete: () => ((query.action = 'delete'), builder),
        single: () => builder,
        maybeSingle: () => ((query.one = true), builder),
        then: (resolve) => resolve({ data: run(), error: null }),
      }
      return builder
    },
  },
}))

const entry = (extra) => ({
  id: 'u1',
  user_id: 'me',
  title: 'Draft emails',
  problem: 'Slow replies',
  ai_tool: 'Claude',
  department_id: 'd1',
  departments: { name: 'Sales' },
  hours_saved_per_week: 3,
  status: 'Idea',
  image_path: 'me/u1/old.png',
  ...extra,
})

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/my-use-cases" element={<MyUseCases />} />
        <Route path="/my-use-cases/new" element={<UseCaseEditor />} />
        <Route path="/my-use-cases/:id/edit" element={<UseCaseEditor />} />
      </Routes>
    </MemoryRouter>,
  )

const png = () => new File(['x'], 'my shot (1).png', { type: 'image/png' })
const picker = () => screen.findByLabelText(/Screenshot \(optional/)
const click = (name) => userEvent.click(screen.getByRole('button', { name }))
const actions = () => fake.log.map(([action]) => action)
const listPage = () => screen.findByRole('heading', { level: 1, name: 'My use cases' })

async function fillForm() {
  await userEvent.type(await screen.findByLabelText('Title'), 'Summaries')
  await userEvent.type(screen.getByLabelText('Problem it solves'), 'Long meetings')
  await userEvent.selectOptions(screen.getByLabelText('AI tool used'), 'Gemini')
  await userEvent.selectOptions(screen.getByLabelText('Department'), 'Sales')
  await userEvent.type(screen.getByLabelText('Hours saved per week'), '2')
}

beforeEach(() => {
  fake.rows = []
  fake.log = []
  fake.uploadFails = false
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

describe('screenshot', () => {
  test('refuses a wrong type and a file that is too large', async () => {
    const user = userEvent.setup({ applyAccept: false })
    open('/my-use-cases/new')
    await user.upload(await picker(), new File(['x'], 'a.gif', { type: 'image/gif' }))
    expect(screen.getByText('Choose a PNG, JPEG or WebP image.')).toBeInTheDocument()
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'b.png', { type: 'image/png' })
    await user.upload(await picker(), big)
    expect(screen.getByText('Choose an image of at most 2 MB.')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  test('creating with an image saves the entry, then uploads into its folder', async () => {
    open('/my-use-cases/new')
    await fillForm()
    await userEvent.upload(await picker(), png())
    expect(screen.getByRole('img', { name: 'New screenshot' })).toBeInTheDocument()
    await click('Save')
    await listPage()
    expect(actions()).toEqual(['insert', 'upload', 'update'])
    const path = fake.log[1][1]
    expect(path).toMatch(/^me\/new\/[0-9a-f-]+\.png$/)
    expect(fake.log[2][1]).toEqual({ image_path: path })
  })

  test('creating without an image uploads nothing', async () => {
    open('/my-use-cases/new')
    await fillForm()
    await click('Save')
    await listPage()
    expect(actions()).toEqual(['insert'])
  })

  test('a failed upload after creating continues on the saved entry', async () => {
    fake.uploadFails = true
    open('/my-use-cases/new')
    await fillForm()
    await userEvent.upload(await picker(), png())
    await click('Save')
    expect(await screen.findByRole('alert')).toHaveTextContent('saved, but the image could not be uploaded')
    expect(await screen.findByLabelText('Title')).toHaveValue('Summaries')
  })

  test('a failed upload while editing saves nothing', async () => {
    fake.rows = [entry()]
    fake.uploadFails = true
    open('/my-use-cases/u1/edit')
    await userEvent.upload(await picker(), png())
    await click('Save')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
    expect(actions()).toEqual(['upload'])
  })

  test('replacing saves the new image before removing the old one', async () => {
    fake.rows = [entry()]
    open('/my-use-cases/u1/edit')
    await userEvent.upload(await picker(), png())
    await click('Save')
    await listPage()
    expect(actions()).toEqual(['upload', 'update', 'remove'])
    expect(fake.log[2][1]).toBe('me/u1/old.png')
  })

  test('removing an image clears it, then deletes the file', async () => {
    fake.rows = [entry()]
    open('/my-use-cases/u1/edit')
    await picker()
    await click('Remove image')
    await click('Save')
    await listPage()
    expect(fake.log[0][1].image_path).toBeNull()
    expect(fake.log[1]).toEqual(['remove', 'me/u1/old.png'])
  })

  test('saving other changes leaves the image alone', async () => {
    fake.rows = [entry()]
    open('/my-use-cases/u1/edit')
    await picker()
    await click('Save')
    await listPage()
    expect(actions()).toEqual(['update'])
    expect(fake.log[0][1]).not.toHaveProperty('image_path')
  })

  test('the list shows the image, and deleting the entry removes it', async () => {
    fake.rows = [entry()]
    open('/my-use-cases')
    expect(await screen.findByRole('img', { name: 'Screenshot for Draft emails' })).toBeInTheDocument()
    await click('Delete')
    await click('Yes, delete')
    await waitFor(() => expect(actions()).toEqual(['delete', 'remove']))
  })
})
