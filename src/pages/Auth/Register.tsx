import React, { useState } from 'react'
import { ELButton } from '../../components/ui/button'
import { ELCard } from '../../components/ui/card'
import { Users, Shield, LogOut, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'
import { auth } from '../../supabase'

export const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async () => {
    setLoading(true)
    setError('')
    
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters')
      setLoading(false)
      return
    }

    try {
      const { data, error: authError } = await auth.signUp(email, password)
      if (authError) throw authError
      
      // Create profile with initial balance
      console.log('User registered, creating profile for:', username)
      console.log('Initial balance: 1,000 coins')
    } catch (e: any) {
      setError(e.message || 'Registration failed. This username/email may already be taken.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-md mx-auto w-full">
        <ELCard className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-primary text-center mb-8">Create Account</h2>
          
          {error && (
            <div className="mb-6 p-red-500/10 border-red-500 rounded-lg mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={(e) => {
            e.preventDefault()
            handleRegister()
          }}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-primary mb-2">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e: any) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                  required
                  minLength={3}
                  maxLength={20}
                />
              </div>
              <div>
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
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-primary mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
                required
                minLength={6}
                maxLength={100}
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-primary mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e: any) => setConfirmPassword(e.target.value)}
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
              {loading ? 'Creating account...' : 'Sign Up'}
            </ELButton>
            
            <div className="text-center mt-4">
              <p className="text-muted text-sm">Already have an account? <a href="/login" className="text-primary hover:underline">Sign In</a></p>
            </div>
          </form>
        </ELCard>
      </div>
    </div>
  )
}