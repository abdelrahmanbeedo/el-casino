import { Navigate, Route, Routes } from 'react-router-dom'
import NavigationBar from './components/layout/navigation-bar'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Auth from './pages/Auth'
import BetDetails from './pages/BetDetails'
import CreateBet from './pages/CreateBet'
import Dashboard from './pages/Dashboard'
import GroupCreate from './pages/GroupCreate'
import GroupJoin from './pages/GroupJoin'
import Groups from './pages/Groups'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary/30 border-t-vibrant" />
        <p className="mt-4 font-bold tracking-widest text-muted">LOADING EL-CASINO...</p>
      </div>
    </div>
  )
}

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      {children}
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route path="/forgot-password" element={<Auth mode="forgot" />} />

      <Route path="/" element={<Protected><Shell><Dashboard /></Shell></Protected>} />
      <Route path="/groups" element={<Protected><Shell><Groups /></Shell></Protected>} />
      <Route path="/create-group" element={<Protected><Shell><GroupCreate /></Shell></Protected>} />
      <Route path="/join-group" element={<Protected><Shell><GroupJoin /></Shell></Protected>} />
      <Route path="/create-bet" element={<Protected><Shell><CreateBet /></Shell></Protected>} />
      <Route path="/bet/:id" element={<Protected><Shell><BetDetails /></Shell></Protected>} />
      <Route path="/leaderboard" element={<Protected><Shell><Leaderboard /></Shell></Protected>} />
      <Route path="/profile" element={<Protected><Shell><Profile /></Shell></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
