// Pure functions for the manager's Dashboard. Hours saved always count only `In use` entries.
import { STATUSES } from './review.js'

const round = (number) => Math.round(number * 100) / 100

const hoursInUse = (useCases) =>
  round(
    useCases
      .filter((useCase) => useCase.status === 'In use')
      .reduce((sum, useCase) => sum + Number(useCase.hours_saved_per_week), 0),
  )

// Total hours saved per week (`In use` only).
export const totalHours = hoursInUse

// Every status with the number of use cases in it, including those with none.
export const countByStatus = (useCases) =>
  STATUSES.map((status) => ({
    status,
    count: useCases.filter((useCase) => useCase.status === status).length,
  }))

// Every department with its hours saved (`In use` only), largest first, then by name.
export const hoursByDepartment = (useCases, departments) =>
  departments
    .map(({ id, name }) => ({
      id,
      name,
      hours: hoursInUse(useCases.filter((useCase) => useCase.department_id === id)),
    }))
    .sort((a, b) => b.hours - a.hours || a.name.localeCompare(b.name))

// Tools with at least one use case of any status, most used first, then by name.
// The hours per tool count `In use` only.
export const topTools = (useCases) =>
  [...new Set(useCases.map((useCase) => useCase.ai_tool))]
    .map((tool) => {
      const entries = useCases.filter((useCase) => useCase.ai_tool === tool)
      return { tool, count: entries.length, hours: hoursInUse(entries) }
    })
    .sort((a, b) => b.count - a.count || a.tool.localeCompare(b.tool))
