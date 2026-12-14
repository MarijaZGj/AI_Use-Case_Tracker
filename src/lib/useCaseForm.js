export const AI_TOOLS = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const LIMITS = { title: 200, problem: 2500, hours: 168 }

export const emptyValues = { title: '', problem: '', aiTool: '', departmentId: '', hours: '' }

export const toValues = (row) => ({
  title: row.title,
  problem: row.problem,
  aiTool: row.ai_tool,
  departmentId: row.department_id,
  hours: String(row.hours_saved_per_week),
})

// Only these five columns are ever sent: never status or manager_comment.
export const toRecord = (values) => ({
  title: values.title.trim(),
  problem: values.problem.trim(),
  ai_tool: values.aiTool,
  department_id: values.departmentId,
  hours_saved_per_week: Number(values.hours),
})

export function validate(values) {
  const errors = {}
  const title = values.title.trim()
  const problem = values.problem.trim()
  const hours = Number(values.hours)

  if (!title) errors.title = 'Enter a title.'
  else if (title.length > LIMITS.title) errors.title = `Use at most ${LIMITS.title} characters.`
  if (!problem) errors.problem = 'Describe the problem it solves.'
  else if (problem.length > LIMITS.problem) errors.problem = `Use at most ${LIMITS.problem} characters.`
  if (!AI_TOOLS.includes(values.aiTool)) errors.aiTool = 'Choose an AI tool.'
  if (!values.departmentId) errors.departmentId = 'Choose a department.'
  if (values.hours.trim() === '' || !(hours >= 0 && hours <= LIMITS.hours)) {
    errors.hours = `Enter a number from 0 to ${LIMITS.hours}.`
  }
  return errors
}
