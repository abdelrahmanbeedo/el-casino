import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

if (!url || !key) {
  console.warn('[EL-CASINO] Supabase credentials are missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
}

export const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'placeholder-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

export const isSupabaseConfigured = Boolean(url && key)

const authRedirectTo = (path: string) => {
  const origin = typeof window === 'undefined' ? 'https://el-casino-one.vercel.app' : window.location.origin
  return `${origin}${path}`
}

export const auth = {
  getSession: () => supabase.auth.getSession(),
  onAuthStateChanged: (callback: (session: any) => void) => supabase.auth.onAuthStateChange((_event, session) => callback(session)),
  signIn: (email: string, password: string) => supabase.auth.signInWithPassword({ email, password }),
  signUp: (email: string, password: string, username: string) =>
    supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, display_name: username },
        emailRedirectTo: authRedirectTo('/'),
      },
    }),
  signOut: () => supabase.auth.signOut(),
  resendConfirmation: (email: string) => supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: authRedirectTo('/') },
  }),
  resetPassword: (email: string) => supabase.auth.resetPasswordForEmail(email, {
    redirectTo: authRedirectTo('/reset-password'),
  }),
}
