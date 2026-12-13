import { createClient } from '@supabase/supabase-js'

// Only the publishable key belongs here. Security is enforced by the database.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)
