import React, { useState } from 'react'
import { ELButton } from '../../components/ui/button'
import { ELCard } from '../../components/ui/card'
import { Users, Shield, LogOut, Clock, XCircle, CheckCircle, MapPin, Heart, Star } from 'lucide-react'
import { auth } from '../../supabase'

export const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSend = async () => {
    setLoading(true)
    setError('')
    try {
      const { error } = await auth.resetPassword(email)
      if (error) throw error
      setSent(true)
    } catch (e: any) {
      setError(e.message || 'Failed to send reset email')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-6">
      <div className="max-w-md mx-auto w-full">
        <ELCard className="p-8 md:p-12">
          <h2 className="text-3xl font-bold text-primary text-center mb-8">
            {sent ? 'Email Sent!' : 'Forgot Password'}
          </h2>
          
          {sent && (
            <div className="mb-6 p-green-500/10 border-green-500 rounded-lg mb-6">
              <p className="text-green-300 text-sm">
                A password reset link has been sent to your email.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-red-500/10 border-red-500 rounded-lg mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {!sent && (
            <form onSubmit={(e) => {
              e.preventDefault()
              handleSend()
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
              
              <ELButton
                variant="primary"
                size="large"
                fullWidth
                disabled={loading}
                type="submit"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </ELButton>
            </form>
          )}
        </ELCard>
      </div>
    </div>
  )
}