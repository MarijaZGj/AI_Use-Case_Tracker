// These decide what is shown. The real protection is in the database.
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import { useAuth } from './AuthProvider.jsx'

function Loading() {
  return (
    <p role="status" className="p-10 text-center text-ink/60">
      Loading…
    </p>
  )
}

export function GuestOnly() {
  const { session } = useAuth()
  const location = useLocation()

  if (session === undefined) return <Loading />
  if (session) return <Navigate to={location.state?.from ?? '/my-use-cases'} replace />
  return <Outlet />
}

export function RequireAuth() {
  const { session, profile, profileLoading, signOut } = useAuth()
  const location = useLocation()

  if (session === undefined) return <Loading />
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (profileLoading) return <Loading />
  if (!profile) {
    return (
      <Card className="mx-auto mt-20 max-w-md text-center">
        <h1 className="text-2xl font-bold">We could not load your account</h1>
        <p className="my-4 text-ink/70">Refresh the page, or log out and try again.</p>
        <Button onClick={signOut}>Log out</Button>
      </Card>
    )
  }
  return <Outlet />
}

export function RequireManager() {
  const { profile } = useAuth()
  return profile.role === 'manager' ? <Outlet /> : <Navigate to="/my-use-cases" replace />
}
