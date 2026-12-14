import { describe, expect, test } from 'vitest'
import { countByStatus, hoursByDepartment, topTools, totalHours } from '../src/lib/dashboardStats.js'

const entry = (status, ai_tool, department_id, hours_saved_per_week) => ({
  status,
  ai_tool,
  department_id,
  hours_saved_per_week,
})

const departments = [
  { id: 'fin', name: 'Finance' },
  { id: 'hr', name: 'HR' },
  { id: 'it', name: 'IT' },
  { id: 'sal', name: 'Sales' },
]

const useCases = [
  entry('In use', 'Claude', 'sal', 0.1),
  entry('In use', 'Claude', 'sal', '0.2'),
  entry('In use', 'ChatGPT', 'fin', 5),
  entry('Testing', 'Gemini', 'hr', 40),
  entry('Idea', 'ChatGPT', 'it', 10),
  entry('Rejected', 'ChatGPT', 'fin', 7),
]

describe('dashboard calculations', () => {
  test('total hours count only In use entries, without long decimals', () => {
    expect(totalHours(useCases)).toBe(5.3)
  })

  test('all four statuses are counted, including those with none', () => {
    expect(countByStatus(useCases.slice(0, 4))).toEqual([
      { status: 'Idea', count: 0 },
      { status: 'Testing', count: 1 },
      { status: 'In use', count: 3 },
      { status: 'Rejected', count: 0 },
    ])
  })

  test('every department is listed, largest first, then by name', () => {
    expect(hoursByDepartment(useCases, departments).map(({ name, hours }) => [name, hours])).toEqual([
      ['Finance', 5],
      ['Sales', 0.3],
      ['HR', 0],
      ['IT', 0],
    ])
  })

  test('used tools are ranked by number of use cases, with In use hours', () => {
    expect(topTools(useCases)).toEqual([
      { tool: 'ChatGPT', count: 3, hours: 5 },
      { tool: 'Claude', count: 2, hours: 0.3 },
      { tool: 'Gemini', count: 1, hours: 0 },
    ])
  })

  test('empty data gives zeros and empty lists', () => {
    expect(totalHours([])).toBe(0)
    expect(countByStatus([]).every(({ count }) => count === 0)).toBe(true)
    expect(hoursByDepartment([], departments).every(({ hours }) => hours === 0)).toBe(true)
    expect(topTools([])).toEqual([])
  })
})
