import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/layout/bottom-nav'
import InstallPrompt from './components/layout/install-prompt'
import NavigationBar from './components/layout/navigation-bar'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Auth from './pages/Auth'
import BetDetails from './pages/BetDetails'
import CreateBet from './pages/CreateBet'
import Dashboard from './pages/Dashboard'
import Explore from './pages/Explore'
import GroupCreate from './pages/GroupCreate'
import GroupJoin from './pages/GroupJoin'
import Groups from './pages/Groups'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import ResetPassword from './pages/ResetPassword'
import Wallet from './pages/Wallet'

function Loading() {
  return (
    <div className="loading-screen">
      <img className="brand-mark" src="/favicon.png" alt="" aria-hidden="true" />
      <p className="eyebrow">Loading EL-CASINO</p>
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
    <>
      <NavigationBar />
      <main id="main">{children}</main>
      <BottomNav />
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route path="/forgot-password" element={<Auth mode="forgot" />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/" element={<Protected><Shell><Dashboard /></Shell></Protected>} />
      <Route path="/groups" element={<Protected><Shell><Groups /></Shell></Protected>} />
      <Route path="/bets" element={<Protected><Shell><Explore /></Shell></Protected>} />
      <Route path="/wallet" element={<Protected><Shell><Wallet /></Shell></Protected>} />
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
      <InstallPrompt />
    </AuthProvider>
  )
}
