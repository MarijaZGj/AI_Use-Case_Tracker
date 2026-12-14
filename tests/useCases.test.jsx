import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import MyUseCases from '../src/pages/MyUseCases.jsx'
import UseCaseEditor from '../src/pages/UseCaseEditor.jsx'

// A stand-in for the database that records every query.
const fake = vi.hoisted(() => ({ rows: [], queries: [], role: 'employee' }))

vi.mock('../src/auth/AuthProvider.jsx', () => ({
  useAuth: () => ({
    session: { user: { id: 'me' } },
    profile: { full_name: 'Test Person', role: fake.role },
  }),
}))

vi.mock('../src/lib/supabase.js', () => ({
  supabase: {
    from: (table) => {
      const query = { table, action: 'select', filters: {} }
      const run = () => {
        fake.queries.push(query)
        if (table === 'departments') return [{ id: 'd1', name: 'Sales' }]
        const matches = fake.rows.filter((row) =>
          Object.entries(query.filters).every(([column, value]) => row[column] === value),
        )
        if (query.action === 'insert') return { id: 'new', ...query.payload }
        if (query.action === 'update') matches.forEach((row) => Object.assign(row, query.payload))
        if (query.action === 'delete') fake.rows = fake.rows.filter((row) => !matches.includes(row))
        return query.one ? (matches[0] ?? null) : matches
      }
      const builder = {
        select: () => builder,
        order: (column, options) => ((query.order = [column, options]), builder),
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
  manager_comment: null,
  approved_at: null,
  delete_requested_at: null,
  ...extra,
})

const open = (path = '/my-use-cases') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/my-use-cases" element={<MyUseCases />} />
        <Route path="/my-use-cases/new" element={<UseCaseEditor />} />
        <Route path="/my-use-cases/:id/edit" element={<UseCaseEditor />} />
      </Routes>
    </MemoryRouter>,
  )

const writes = () => fake.queries.filter((query) => query.action !== 'select')
const click = (name) => userEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  fake.rows = []
  fake.queries = []
  fake.role = 'employee'
})

describe('list', () => {
  test('asks only for own entries, newest first', async () => {
    fake.role = 'manager'
    fake.rows = [entry({ manager_comment: 'Nice' }), entry({ id: 'u2', user_id: 'other', title: 'Not mine' })]
    open()
    expect(await screen.findByRole('heading', { name: 'Draft emails' })).toBeInTheDocument()
    expect(screen.getByText('Nice')).toBeInTheDocument()
    expect(screen.queryByText('Not mine')).not.toBeInTheDocument()
    expect(fake.queries[0].filters).toEqual({ user_id: 'me' })
    expect(fake.queries[0].order).toEqual(['created_at', { ascending: false }])
  })

  test('deleting asks for confirmation first', async () => {
    fake.rows = [entry()]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    await click('Delete')
    expect(writes()).toHaveLength(0)
    await click('Yes, delete')
    expect(await screen.findByText(/no use cases yet/)).toBeInTheDocument()
  })

  test('an approved entry gets a deletion request, which can be withdrawn', async () => {
    fake.rows = [entry({ status: 'Testing', approved_at: '2026-12-01' })]
    open()
    await screen.findByRole('heading', { name: 'Draft emails' })
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
    await click('Request deletion')
    await click('Yes, request')
    expect(await screen.findByText('Deletion requested')).toBeInTheDocument()
    await click('Withdraw deletion request')
    expect(await screen.findByRole('button', { name: 'Request deletion' })).toBeInTheDocument()
    expect(writes().map((query) => query.action)).toEqual(['update', 'update'])
  })

  test('a manager deletes their own approved entry directly', async () => {
    fake.role = 'manager'
    fake.rows = [entry({ approved_at: '2026-12-01' })]
    open()
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })
})

describe('form', () => {
  const save = () => click('Save')

  test('refuses missing or invalid values without sending them', async () => {
    open('/my-use-cases/new')
    await userEvent.type(await screen.findByLabelText('Title'), '   ')
    await userEvent.type(screen.getByLabelText('Hours saved per week'), '200')
    await save()
    for (const message of [
      'Enter a title.',
      'Describe the problem it solves.',
      'Choose an AI tool.',
      'Choose a department.',
      'Enter a number from 0 to 168.',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument()
    }
    expect(writes()).toHaveLength(0)
  })

  test('creates with the entered values and no status or comment', async () => {
    open('/my-use-cases/new')
    await userEvent.type(await screen.findByLabelText('Title'), ' Summaries ')
    await userEvent.type(screen.getByLabelText('Problem it solves'), 'Long meetings')
    await userEvent.selectOptions(screen.getByLabelText('AI tool used'), 'Gemini')
    await userEvent.selectOptions(screen.getByLabelText('Department'), 'Sales')
    await userEvent.type(screen.getByLabelText('Hours saved per week'), '1.5')
    await save()
    expect(await screen.findByRole('heading', { level: 1, name: 'My use cases' })).toBeInTheDocument()
    expect(writes()[0].payload).toEqual({
      user_id: 'me',
      title: 'Summaries',
      problem: 'Long meetings',
      ai_tool: 'Gemini',
      department_id: 'd1',
      hours_saved_per_week: 1.5,
    })
  })

  test('editing an In use entry warns and never sends status or comment', async () => {
    fake.rows = [entry({ status: 'In use', approved_at: '2026-12-01', manager_comment: 'Good' })]
    open('/my-use-cases/u1/edit')
    expect(await screen.findByText(/sends it back to/)).toBeInTheDocument()
    expect(screen.getByLabelText('Title')).toHaveValue('Draft emails')
    await save()
    await screen.findByRole('heading', { level: 1, name: 'My use cases' })
    expect(Object.keys(writes()[0].payload).sort()).toEqual(
      ['ai_tool', 'department_id', 'hours_saved_per_week', 'problem', 'title'],
    )
  })

  test("someone else's entry cannot be opened", async () => {
    fake.rows = [entry({ user_id: 'other' })]
    open('/my-use-cases/u1/edit')
    expect(await screen.findByRole('alert')).toHaveTextContent('not yours')
  })
})
