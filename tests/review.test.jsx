import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { RequireManager } from '../src/auth/guards.jsx'
import Review from '../src/pages/Review.jsx'

// A stand-in for the database that records every query.
const fake = vi.hoisted(() => ({ rows: [], queries: [], role: 'manager' }))

vi.mock('../src/auth/AuthProvider.jsx', () => ({
  useAuth: () => ({
    session: { user: { id: 'boss' } },
    profile: { full_name: 'The Boss', role: fake.role },
  }),
}))

vi.mock('../src/lib/supabase.js', () => ({
  supabase: {
    from: (table) => {
      const query = { table, action: 'select', filters: {}, notNull: [] }
      const run = () => {
        fake.queries.push(query)
        if (table === 'departments') {
          return [
            { id: 'd1', name: 'Sales' },
            { id: 'd2', name: 'Finance' },
          ]
        }
        const matches = fake.rows.filter(
          (row) =>
            Object.entries(query.filters).every(([column, value]) => row[column] === value) &&
            query.notNull.every((column) => row[column] !== null),
        )
        if (query.action === 'update') matches.forEach((row) => Object.assign(row, query.payload))
        if (query.action === 'delete') fake.rows = fake.rows.filter((row) => !matches.includes(row))
        return matches.map((row) => ({ ...row }))
      }
      const builder = {
        select: () => builder,
        order: () => builder,
        eq: (column, value) => ((query.filters[column] = value), builder),
        not: (column) => (query.notNull.push(column), builder),
        update: (payload) => (Object.assign(query, { action: 'update', payload }), builder),
        delete: () => ((query.action = 'delete'), builder),
        then: (resolve) => resolve({ data: run(), error: null }),
      }
      return builder
    },
  },
}))

const entry = (extra) => ({
  id: 'u1',
  user_id: 'ann',
  title: 'Draft emails',
  problem: 'Slow replies',
  ai_tool: 'Claude',
  department_id: 'd1',
  departments: { name: 'Sales' },
  profiles: { full_name: 'Ann Author' },
  hours_saved_per_week: 3,
  status: 'Idea',
  manager_comment: null,
  created_at: '2026-12-01T10:00:00Z',
  delete_requested_at: null,
  ...extra,
})

const second = (extra) =>
  entry({
    id: 'u2',
    title: 'Check invoices',
    department_id: 'd2',
    departments: { name: 'Finance' },
    profiles: { full_name: 'Ben Writer' },
    status: 'In use',
    ...extra,
  })

const open = () =>
  render(
    <MemoryRouter initialEntries={['/review']}>
      <Routes>
        <Route element={<RequireManager />}>
          <Route path="/review" element={<Review />} />
        </Route>
        <Route path="/my-use-cases" element={<p>My page</p>} />
      </Routes>
    </MemoryRouter>,
  )

const writes = () => fake.queries.filter((query) => query.action !== 'select')
const click = (name) => userEvent.click(screen.getByRole('button', { name }))
const heading = (name) => screen.queryByRole('heading', { name })
const choose = (label, option) => userEvent.selectOptions(screen.getByLabelText(label), option)

beforeEach(() => {
  fake.rows = [entry(), second()]
  fake.queries = []
  fake.role = 'manager'
})

describe('review page', () => {
  test('lists entries from several authors with their names', async () => {
    open()
    expect(await screen.findByRole('heading', { name: 'Draft emails' })).toBeInTheDocument()
    expect(heading('Check invoices')).toBeInTheDocument()
    expect(screen.getByText(/Ann Author/)).toBeInTheDocument()
    expect(screen.getByText(/Ben Writer/)).toBeInTheDocument()
  })

  test('filters by status and department, alone and together', async () => {
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await choose('Filter by status', 'In use')
    expect(heading('Draft emails')).not.toBeInTheDocument()
    expect(heading('Check invoices')).toBeInTheDocument()

    await choose('Filter by status', 'All statuses')
    await choose('Filter by department', 'Sales')
    expect(heading('Draft emails')).toBeInTheDocument()
    expect(heading('Check invoices')).not.toBeInTheDocument()

    await choose('Filter by status', 'In use')
    expect(screen.getByText('No use cases match these filters.')).toBeInTheDocument()
  })

  test('can show only deletion requests', async () => {
    fake.rows = [entry(), second({ delete_requested_at: '2026-12-02' })]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await userEvent.click(screen.getByLabelText('Deletion requests only'))
    expect(heading('Draft emails')).not.toBeInTheDocument()
    expect(heading('Check invoices')).toBeInTheDocument()
  })

  test('saving sends only what was changed', async () => {
    fake.rows = [second()]
    open()
    expect(await screen.findByRole('button', { name: 'Save' })).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Comment'), ' Well done ')
    await click('Save')
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
    expect(writes()[0].payload).toEqual({ manager_comment: 'Well done' })

    await choose('Status', 'Rejected')
    await click('Save')
    expect(writes()[1].payload).toEqual({ status: 'Rejected' })
  })

  test('an emptied comment is removed', async () => {
    fake.rows = [entry({ manager_comment: 'Old' })]
    open()
    await userEvent.clear(await screen.findByLabelText('Comment'))
    await click('Save')
    expect(writes()[0].payload).toEqual({ manager_comment: null })
  })

  test('a comment over 500 characters is not sent', async () => {
    fake.rows = [entry()]
    open()
    const box = await screen.findByLabelText('Comment')
    fireEvent.change(box, { target: { value: 'x'.repeat(501) } })
    expect(screen.getByText('Use at most 500 characters.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    fireEvent.submit(box.closest('form'))
    expect(writes()).toHaveLength(0)
  })

  test('a failed save says so and keeps the typed comment', async () => {
    fake.rows = [entry()]
    open()
    await userEvent.type(await screen.findByLabelText('Comment'), 'Keep me')
    fake.rows[0].id = 'changed-elsewhere' // the update now matches no rows
    await click('Save')
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save')
  })

  test('confirming a deletion request asks first', async () => {
    fake.rows = [entry({ delete_requested_at: '2026-12-02' }), second()]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await click('Confirm deletion')
    expect(writes()).toHaveLength(0)
    await click('Yes, delete')
    expect(await screen.findByText('Deleted.')).toBeInTheDocument()
    expect(heading('Draft emails')).not.toBeInTheDocument()
  })

  test('a withdrawn request is not deleted', async () => {
    fake.rows = [entry({ delete_requested_at: '2026-12-02' })]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await click('Confirm deletion')
    fake.rows[0].delete_requested_at = null
    await click('Yes, delete')
    expect(await screen.findByRole('alert')).toHaveTextContent('withdrawn')
    expect(heading('Draft emails')).toBeInTheDocument()
  })

  test('declining keeps the entry and removes the mark', async () => {
    fake.rows = [entry({ delete_requested_at: '2026-12-02' })]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await click('Decline')
    expect(await screen.findByText('Request declined.')).toBeInTheDocument()
    expect(heading('Draft emails')).toBeInTheDocument()
    expect(screen.queryByText('Deletion requested')).not.toBeInTheDocument()
    expect(writes()[0].payload).toEqual({ delete_requested_at: null })
  })

  test('an employee cannot open the page', async () => {
    fake.role = 'employee'
    open()
    expect(await screen.findByText('My page')).toBeInTheDocument()
    expect(fake.queries).toHaveLength(0)
  })
})
