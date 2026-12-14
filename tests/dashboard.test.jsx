import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { RequireManager } from '../src/auth/guards.jsx'
import Dashboard from '../src/pages/Dashboard.jsx'
import { listAllUseCases } from '../src/lib/useCases.js'

const fake = vi.hoisted(() => ({ role: 'manager' }))

vi.mock('../src/auth/AuthProvider.jsx', () => ({
  useAuth: () => ({ session: { user: { id: 'boss' } }, profile: { full_name: 'The Boss', role: fake.role } }),
}))

vi.mock('../src/lib/useCases.js', () => ({
  listAllUseCases: vi.fn(),
  listDepartments: vi.fn(async () => [
    { id: 'd1', name: 'Sales' },
    { id: 'd2', name: 'Finance' },
  ]),
}))

const open = () =>
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route element={<RequireManager />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="/my-use-cases" element={<p>My page</p>} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  fake.role = 'manager'
  vi.mocked(listAllUseCases).mockReset()
  vi.mocked(listAllUseCases).mockResolvedValue([
    { status: 'In use', ai_tool: 'Claude', department_id: 'd1', hours_saved_per_week: 4.5 },
    { status: 'Idea', ai_tool: 'Claude', department_id: 'd2', hours_saved_per_week: 9 },
  ])
})

describe('dashboard page', () => {
  test('shows the numbers as text', async () => {
    open()
    expect(await screen.findByText('4.5')).toBeInTheDocument()
    expect(screen.getByText('4.5 hours saved')).toBeInTheDocument()
    expect(screen.getByText('0 hours saved')).toBeInTheDocument()
    expect(screen.getByText('2 use cases · 4.5 hours saved')).toBeInTheDocument()
    for (const [status, count] of [['Idea', 1], ['Testing', 0], ['In use', 1], ['Rejected', 0]]) {
      expect(screen.getAllByRole('listitem').some((item) => item.textContent === `${status}${count}`)).toBe(true)
    }
  })

  test('says there is nothing to show when there are no use cases', async () => {
    vi.mocked(listAllUseCases).mockResolvedValue([])
    open()
    expect(await screen.findAllByText('Nothing to show yet.')).toHaveLength(4)
  })

  test('a failed load shows a message and no numbers', async () => {
    vi.mocked(listAllUseCases).mockRejectedValue(new Error('offline'))
    open()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load')
    expect(screen.queryByText('Hours saved per week')).not.toBeInTheDocument()
  })

  test('an employee cannot open the page', async () => {
    fake.role = 'employee'
    open()
    expect(await screen.findByText('My page')).toBeInTheDocument()
    expect(listAllUseCases).not.toHaveBeenCalled()
  })
})
