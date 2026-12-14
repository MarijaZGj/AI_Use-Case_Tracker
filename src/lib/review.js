// Pure functions for the manager's Review page.
export const STATUSES = ['Idea', 'Testing', 'In use', 'Rejected']
export const COMMENT_LIMIT = 500

export const noFilters = { status: '', departmentId: '', requestsOnly: false }

export const filterUseCases = (useCases, filters) =>
  useCases.filter(
    (useCase) =>
      (!filters.status || useCase.status === filters.status) &&
      (!filters.departmentId || useCase.department_id === filters.departmentId) &&
      (!filters.requestsOnly || Boolean(useCase.delete_requested_at)),
  )

// Only what the manager actually changed, so a Save never writes back an outdated status.
// A null draft value means the manager did not touch that field.
export function reviewChanges(useCase, draft) {
  const changes = {}
  if (draft.status !== null && draft.status !== useCase.status) changes.status = draft.status
  if (draft.comment !== null) {
    const comment = draft.comment.trim() || null
    if (comment !== (useCase.manager_comment ?? null)) changes.manager_comment = comment
  }
  return changes
}
