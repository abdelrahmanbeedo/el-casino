import React, { useState } from 'react'
import { ELButton } from '../../components/ui/button'
import { ELCard } from '../../components/ui/card'
import { Users, Shield, LogOut, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'
import { auth } from '../../supabase'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const { data, error: authError } = await auth.signIn(email, password)
      if (authError) throw authError
      console.log('Login successful', data)
    } catch (e: any) {
      setError(e.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-md mx-auto w-full">
        <ELCard className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-primary text-center mb-8">Welcome Back</h2>
          
          {error && (
            <div className="mb-6 p-red-500/10 border-red-500 rounded-lg mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={(e) => {
            e.preventDefault()
            handleLogin()
          }}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-primary mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                required
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-primary mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                required
              />
            </div>
            <ELButton
              variant="primary"
              size="large"
              fullWidth
              type="submit"
              disabled={loading}
              className="mb-4"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </ELButton>
            
            <div className="text-center mt-4">
              <a href="/forgot-password" className="text-primary hover:underline text-sm">
                Forgot password?
              </a>
            </div>
          </form>
        </ELCard>
      </div>
    </div>
  )
}