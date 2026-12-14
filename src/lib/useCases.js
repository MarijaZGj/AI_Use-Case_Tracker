// Every database call for use cases. The security rules are in the database.
import { removeScreenshot } from './screenshots.js'
import { supabase } from './supabase.js'

const COLUMNS = '*, departments(name)'

function unwrap({ data, error }) {
  if (error) throw error
  return data
}

// The database can refuse an update or delete without an error: it just changes no rows.
function mustChange(result) {
  const rows = unwrap(result)
  if (rows.length === 0) throw new Error('Nothing was changed')
  return rows
}

// The image goes only after its row is gone: until then storage refuses to delete it.
async function removeImages(rows) {
  for (const row of rows) if (row.image_path) await removeScreenshot(row.image_path)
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

// For the Review page: the database returns other people's rows only to a manager.
export async function listAllUseCases() {
  return unwrap(
    await supabase
      .from('use_cases')
      .select(`${COLUMNS}, profiles(full_name)`)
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
  return unwrap(await supabase.from('use_cases').insert({ ...record, user_id: userId }).select().single())
}

export async function updateUseCase(id, record) {
  mustChange(await supabase.from('use_cases').update(record).eq('id', id).select())
}

export async function deleteUseCase(id) {
  await removeImages(mustChange(await supabase.from('use_cases').delete().eq('id', id).select()))
}

// Deletes only while the request is still waiting, not one the author has withdrawn.
export async function confirmDeletion(id) {
  const rows = mustChange(
    await supabase.from('use_cases').delete().eq('id', id).not('delete_requested_at', 'is', null).select(),
  )
  await removeImages(rows)
}

export async function setDeletionRequest(id, requested) {
  await updateUseCase(id, { delete_requested_at: requested ? new Date().toISOString() : null })
}
