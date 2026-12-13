import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextInput from '../components/TextInput.jsx'
import { authErrorMessage } from '../lib/authErrors.js'

function validate({ fullName, email, password }) {
  const errors = {}
  if (!fullName.trim()) errors.fullName = 'Enter your full name.'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (password.length < 6) errors.password = 'Use at least 6 characters.'
  return errors
}

export default function Signup() {
  const { signUp } = useAuth()
  const location = useLocation()
  const [values, setValues] = useState({ fullName: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const bind = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  })

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setError('')
    if (Object.keys(found).length) return

    setBusy(true)
    try {
      await signUp(values.fullName.trim(), values.email.trim(), values.password)
    } catch (e) {
      setError(authErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Sign up">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextInput label="Full name" autoComplete="name" {...bind('fullName')} />
        <TextInput label="Email" type="email" autoComplete="email" {...bind('email')} />
        <TextInput label="Password" type="password" autoComplete="new-password" {...bind('password')} />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
