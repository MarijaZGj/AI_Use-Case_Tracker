// @vitest-environment node
// Security rules, tested against the real Supabase project with the publishable key.
import { createClient } from '@supabase/supabase-js'
import { existsSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

if (existsSync('.env')) process.loadEnvFile('.env')

const env = process.env
const required = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'RLS_TEST_A_EMAIL',
  'RLS_TEST_A_PASSWORD',
  'RLS_TEST_B_EMAIL',
  'RLS_TEST_B_PASSWORD',
  'RLS_TEST_MANAGER_EMAIL',
  'RLS_TEST_MANAGER_PASSWORD',
]
const missing = required.filter((name) => !env[name])
if (missing.length) console.warn(`Skipping security tests, missing in .env: ${missing.join(', ')}`)

const PREFIX = '[rls-test]'

const client = () =>
  createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

async function signIn(who) {
  const db = client()
  const { data, error } = await db.auth.signInWithPassword({
    email: env[`RLS_TEST_${who}_EMAIL`],
    password: env[`RLS_TEST_${who}_PASSWORD`],
  })
  if (error) throw new Error(`Could not log in test account ${who}: ${error.message}`)
  return { db, id: data.user.id }
}

describe.skipIf(missing.length > 0)('database security rules', { timeout: 30_000 }, () => {
  let a, b, manager, departmentId

  const newUseCase = (user, extra = {}) =>
    user.db
      .from('use_cases')
      .insert({
        user_id: user.id,
        title: `${PREFIX} title`,
        problem: 'A problem',
        ai_tool: 'Claude',
        department_id: departmentId,
        hours_saved_per_week: 2,
        ...extra,
      })
      .select()
      .single()

  async function create(user, extra) {
    const { data, error } = await newUseCase(user, extra)
    if (error) throw new Error(error.message)
    return data
  }

  const update = (user, id, values) => user.db.from('use_cases').update(values).eq('id', id).select()
  const remove = (user, id) => user.db.from('use_cases').delete().eq('id', id).select()
  const read = async (user, id) =>
    (await user.db.from('use_cases').select().eq('id', id).maybeSingle()).data

  // Removes entries made by this or an earlier, interrupted run.
  async function cleanUp() {
    const { data } = await manager.db.from('use_cases').select().like('title', `${PREFIX}%`)
    for (const row of data ?? []) {
      const author = [a, b, manager].find((user) => user.id === row.user_id)
      if (!author) continue
      if (!(await remove(author, row.id)).data?.length) {
        await update(author, row.id, { delete_requested_at: new Date().toISOString() })
        await remove(manager, row.id)
      }
      if (row.image_path) await author.db.storage.from('screenshots').remove([row.image_path])
    }
  }

  beforeAll(async () => {
    ;[a, b, manager] = await Promise.all([signIn('A'), signIn('B'), signIn('MANAGER')])
    const { data, error } = await a.db.from('departments').select().order('name')
    if (error) throw new Error(error.message)
    departmentId = data[0].id
    await cleanUp()
  }, 60_000)

  afterAll(async () => {
    if (departmentId) await cleanUp()
  }, 60_000)

  test('the test accounts have the expected roles', async () => {
    for (const [user, role] of [[a, 'employee'], [b, 'employee'], [manager, 'manager']]) {
      const { data } = await user.db.from('profiles').select('role').eq('id', user.id).single()
      expect(data.role).toBe(role)
    }
  })

  test('the five departments exist', async () => {
    const { data } = await a.db.from('departments').select('name')
    expect(data.map((d) => d.name).sort()).toEqual(['Finance', 'HR', 'IT', 'Marketing', 'Sales'])
  })

  test('a logged-out visitor reads nothing', async () => {
    const anon = client()
    for (const table of ['departments', 'profiles', 'use_cases']) {
      const { data, error } = await anon.from(table).select()
      expect(error).not.toBeNull()
      expect(data).toBeNull()
    }
  })

  test('an employee creates, edits and deletes their own use case', async () => {
    const row = await create(a)
    const edited = await update(a, row.id, { title: `${PREFIX} edited` })
    expect(edited.data).toHaveLength(1)
    expect((await remove(a, row.id)).data).toHaveLength(1)
  })

  test("an employee cannot read, change or delete someone else's use case", async () => {
    const row = await create(a)
    expect(await read(b, row.id)).toBeNull()
    expect((await update(b, row.id, { title: `${PREFIX} hacked` })).data).toHaveLength(0)
    expect((await remove(b, row.id)).data).toHaveLength(0)
    expect((await read(a, row.id)).title).toBe(`${PREFIX} title`)
  })

  test('an employee cannot create a use case for someone else', async () => {
    const { error } = await newUseCase(b, { user_id: a.id })
    expect(error).not.toBeNull()
  })

  test('a new use case starts as Idea whatever is sent', async () => {
    const row = await create(a, { status: 'In use', manager_comment: 'Approved by me' })
    expect(row.status).toBe('Idea')
    expect(row.manager_comment).toBeNull()
    expect(row.approved_at).toBeNull()
  })

  test('an employee cannot change status, comment or approval date', async () => {
    const row = await create(a)
    for (const values of [
      { status: 'In use' },
      { manager_comment: 'Great' },
      { title: `${PREFIX} mixed`, status: 'Testing' },
      { approved_at: new Date().toISOString() },
      { user_id: b.id },
    ]) {
      expect((await update(a, row.id, values)).error).not.toBeNull()
    }
    expect(await read(a, row.id)).toMatchObject({ status: 'Idea', title: `${PREFIX} title` })
  })

  test('an employee cannot change their role or see other profiles', async () => {
    const { error } = await a.db.from('profiles').update({ role: 'manager' }).eq('id', a.id)
    expect(error).not.toBeNull()
    const { data } = await a.db.from('profiles').select()
    expect(data.map((p) => p.id)).toEqual([a.id])
  })

  test('invalid values are rejected', async () => {
    for (const bad of [
      { title: '   ' },
      { problem: '' },
      { hours_saved_per_week: -1 },
      { ai_tool: 'Bard' },
    ]) {
      expect((await newUseCase(a, bad)).error).not.toBeNull()
    }
  })

  test('a manager reads all entries but changes only status and comment', async () => {
    const row = await create(a)
    expect(await read(manager, row.id)).not.toBeNull()
    expect((await update(manager, row.id, { title: `${PREFIX} no` })).error).not.toBeNull()
    expect((await remove(manager, row.id)).data).toHaveLength(0)
    const reviewed = await update(manager, row.id, { status: 'Testing', manager_comment: 'Try it' })
    expect(reviewed.data[0]).toMatchObject({ status: 'Testing', manager_comment: 'Try it' })
    expect((await update(manager, row.id, { manager_comment: 'x'.repeat(501) })).error).not.toBeNull()
  })

  test('editing an approved entry sends it back to Testing', async () => {
    const row = await create(a)
    await update(manager, row.id, { status: 'In use' })
    const same = await update(a, row.id, { title: row.title })
    expect(same.data[0].status).toBe('In use')
    const changed = await update(a, row.id, { hours_saved_per_week: 8 })
    expect(changed.data[0].status).toBe('Testing')
    expect(changed.data[0].approved_at).not.toBeNull()
  })

  test('a Testing entry is edited and deleted like an approved one', async () => {
    const row = await create(a)
    await update(manager, row.id, { status: 'Testing' })
    const changed = await update(a, row.id, { hours_saved_per_week: 5 })
    expect(changed.data[0].status).toBe('Testing')
    expect((await remove(a, row.id)).data).toHaveLength(0)
    const asked = await update(a, row.id, { delete_requested_at: new Date().toISOString() })
    expect(asked.data[0].delete_requested_at).not.toBeNull()
    expect((await remove(manager, row.id)).data).toHaveLength(1)
  })

  test('deleting an approved entry needs the manager', async () => {
    const row = await create(a)
    await update(manager, row.id, { status: 'In use' })
    expect((await remove(a, row.id)).data).toHaveLength(0)

    const request = () => update(a, row.id, { delete_requested_at: new Date().toISOString() })
    expect((await request()).data[0].delete_requested_at).not.toBeNull()
    const declined = await update(manager, row.id, { delete_requested_at: null })
    expect(declined.data[0].delete_requested_at).toBeNull()

    await request()
    expect((await remove(manager, row.id)).data).toHaveLength(1)
  })

  test('a screenshot is private and cannot be changed behind an approved entry', async () => {
    const files = (user) => user.db.storage.from('screenshots')
    const png = new Blob([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], { type: 'image/png' })
    const row = await create(a)
    const path = `${a.id}/${row.id}/${crypto.randomUUID()}.png`
    const options = { contentType: 'image/png' }

    expect((await files(b).upload(path, png, options)).error).not.toBeNull()
    expect((await files(a).upload(path, png, options)).error).toBeNull()
    expect((await update(a, row.id, { image_path: path })).data).toHaveLength(1)

    expect((await files(a).download(path)).error).toBeNull()
    expect((await files(manager).download(path)).error).toBeNull()
    expect((await files(b).download(path)).error).not.toBeNull()
    expect((await files({ db: client() }).download(path)).error).not.toBeNull()
    const open = `${env.VITE_SUPABASE_URL}/storage/v1/object/public/screenshots/${path}`
    expect((await fetch(open)).ok).toBe(false)

    // An entry cannot point to someone else's file.
    const other = await create(b)
    expect((await update(b, other.id, { image_path: path })).error).not.toBeNull()

    await update(manager, row.id, { status: 'In use' })
    expect((await update(manager, row.id, { image_path: null })).error).not.toBeNull()
    for (const user of [a, b, manager]) await files(user).remove([path])
    expect((await files(a).upload(path, png, { ...options, upsert: true })).error).not.toBeNull()
    expect((await files(a).download(path)).error).toBeNull()

    const changed = await update(a, row.id, { image_path: null })
    expect(changed.data[0].status).toBe('Testing')
    expect((await files(a).remove([path])).data).toHaveLength(1)
  })
})
