import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { auth, supabase } from '../supabase'
import type { Profile } from '../lib/types'

type AuthContextValue = {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, username: string) => Promise<{ error: string | null; message?: string }>
  signOut: () => Promise<void>
  resendConfirmation: (email: string) => Promise<{ error: string | null }>
  resetPassword: (email: string) => Promise<{ error: string | null }>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
    setProfile((data as Profile) || null)
  }, [])

  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      setSession(data.session)
      if (data.session?.user) await loadProfile(data.session.user.id)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      if (nextSession?.user) void loadProfile(nextSession.user.id)
      else setProfile(null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await auth.signIn(email, password)
    return { error: error?.message || null }
  }, [])

  const signUp = useCallback(async (email: string, password: string, username: string) => {
    const { data, error } = await auth.signUp(email, password, username)
    if (error) return { error: error.message }
    if (!data.session) {
      return { error: null, message: 'Check your inbox to confirm your email, then sign in.' }
    }
    return { error: null }
  }, [])

  const signOut = useCallback(async () => {
    await auth.signOut()
    setSession(null)
    setProfile(null)
  }, [])

  const resendConfirmation = useCallback(async (email: string) => {
    const { error } = await auth.resendConfirmation(email)
    return { error: error?.message || null }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await auth.resetPassword(email)
    return { error: error?.message || null }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (session?.user) await loadProfile(session.user.id)
  }, [loadProfile, session])

  const value = useMemo(
    () => ({ user: session?.user ?? null, session, profile, loading, signIn, signUp, signOut, resendConfirmation, resetPassword, refreshProfile }),
    [session, profile, loading, signIn, signUp, signOut, resendConfirmation, resetPassword, refreshProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
