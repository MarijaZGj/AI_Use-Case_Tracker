import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // undefined: the saved session has not been checked yet. null: logged out.
  const [session, setSession] = useState(undefined)
  const [result, setResult] = useState({ userId: null, profile: null })
  const userId = session?.user.id

  useEffect(() => {
    // Fires once with the saved session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!userId) {
      setResult({ userId: null, profile: null })
      return
    }
    let cancelled = false
    supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (!cancelled) setResult({ userId, profile: data })
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signUp = useCallback(async (fullName, email, password) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }, [])

  const signOut = useCallback(() => supabase.auth.signOut({ scope: 'local' }), [])

  const value = {
    session,
    profile: result.profile,
    profileLoading: Boolean(userId) && result.userId !== userId,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
