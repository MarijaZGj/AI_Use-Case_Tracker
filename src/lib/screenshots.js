// Screenshots live in a private bucket. Who may view or change them is decided by its policies.
import { supabase } from './supabase.js'

export const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

const bucket = () => supabase.storage.from('screenshots')

export function imageProblem(file) {
  if (!IMAGE_TYPES[file.type]) return 'Choose a PNG, JPEG or WebP image.'
  if (file.size > MAX_IMAGE_BYTES) return 'Choose an image of at most 2 MB.'
  return ''
}

// The file's own name is not used, so unusual characters cannot cause trouble.
export async function uploadScreenshot(userId, useCaseId, file) {
  const path = `${userId}/${useCaseId}/${crypto.randomUUID()}.${IMAGE_TYPES[file.type]}`
  const { error } = await bucket().upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}

// Never fails the action around it: at worst an unused file stays in storage.
export async function removeScreenshot(path) {
  try {
    await bucket().remove([path])
  } catch {
    // Nothing to tell the user.
  }
}

// Downloaded with the user's login, so no shareable address is ever created.
export async function downloadScreenshot(path) {
  const { data, error } = await bucket().download(path)
  if (error) throw error
  return data
}
