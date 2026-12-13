import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextInput from '../components/TextInput.jsx'
import { authErrorMessage } from '../lib/authErrors.js'
import { demoManager } from '../lib/demoAccount.js'

export default function Login() {
  const { signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setError('')
    setBusy(true)
    try {
      // On success the route guard moves us on.
      await signIn(email.trim(), password)
    } catch (e) {
      setError(authErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Log in">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextInput label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextInput label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        No account?{' '}
        <Link to="/signup" state={location.state} className="font-semibold underline">
          Sign up
        </Link>
      </p>
      <aside className="mt-6 rounded-2xl bg-yellow p-4 text-sm">
        <h2 className="font-bold">Demo manager account</h2>
        <p className="mt-1 break-all">
          Email: <span className="font-label">{demoManager.email}</span>
        </p>
        <p className="break-all">
          Password: <span className="font-label">{demoManager.password}</span>
        </p>
      </aside>
    </AuthLayout>
  )
}
