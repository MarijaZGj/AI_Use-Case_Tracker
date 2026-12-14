// Every database call for a user's own use cases. The security rules are in the database.
import { supabase } from './supabase.js'

const COLUMNS = '*, departments(name)'

function unwrap({ data, error }) {
  if (error) throw error
  return data
}

// The database can refuse an update or delete without an error: it just changes no rows.
function mustChange(result) {
  if (unwrap(result).length === 0) throw new Error('Nothing was changed')
}

// Filter by author: a manager is allowed to read everyone's entries.
export async function listMyUseCases(userId) {
  return unwrap(
    await supabase
      .from('use_cases')
      .select(COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  )
}

export async function getMyUseCase(id, userId) {
  return unwrap(
    await supabase.from('use_cases').select(COLUMNS).eq('id', id).eq('user_id', userId).maybeSingle(),
  )
}

export async function listDepartments() {
  return unwrap(await supabase.from('departments').select('id, name').order('name'))
}

export async function createUseCase(record, userId) {
  unwrap(await supabase.from('use_cases').insert({ ...record, user_id: userId }).select().single())
}

export async function updateUseCase(id, record) {
  mustChange(await supabase.from('use_cases').update(record).eq('id', id).select())
}

export async function deleteUseCase(id) {
  mustChange(await supabase.from('use_cases').delete().eq('id', id).select())
}

export async function setDeletionRequest(id, requested) {
  await updateUseCase(id, { delete_requested_at: requested ? new Date().toISOString() : null })
}
