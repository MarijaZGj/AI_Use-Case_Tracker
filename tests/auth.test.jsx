import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from '../src/App.jsx'

// A stand-in for Supabase, so no real accounts are created.
const fake = vi.hoisted(() => ({ session: null, profile: null, listener: null }))

vi.mock('../src/lib/supabase.js', () => {
  const emit = (session) => {
    fake.session = session
    fake.listener?.('CHANGE', session)
  }
  return {
    supabase: {
      auth: {
        onAuthStateChange: (listener) => {
          fake.listener = listener
          queueMicrotask(() => listener('INITIAL_SESSION', fake.session))
          return { data: { subscription: { unsubscribe: () => {} } } }
        },
        signInWithPassword: vi.fn(async ({ password }) => {
          if (password !== 'right-password') return { error: { code: 'invalid_credentials' } }
          emit({ user: { id: 'u1' } })
          return { error: null }
        }),
        signUp: vi.fn(async () => {
          emit({ user: { id: 'u1' } })
          return { error: null }
        }),
        signOut: vi.fn(async () => {
          emit(null)
          return { error: null }
        }),
      },
      from: () => ({
        select: () => ({ eq: () => ({ single: async () => ({ data: fake.profile }) }) }),
      }),
    },
  }
})

const { supabase } = await import('../src/lib/supabase.js')

const open = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

const logInAs = (role) => {
  fake.session = { user: { id: 'u1' } }
  fake.profile = { full_name: 'Test Person', role }
}

const heading = (name) => screen.findByRole('heading', { level: 1, name })

beforeEach(() => {
  vi.clearAllMocks()
  fake.session = null
  fake.profile = { full_name: 'Test Person', role: 'employee' }
})

describe('protected pages', () => {
  test.each(['/my-use-cases', '/review', '/dashboard', '/nowhere'])(
    'a visitor opening %s sees the login page',
    async (path) => {
      open(path)
      expect(await heading('Log in')).toBeInTheDocument()
    },
  )

  test.each(['/review', '/dashboard', '/login'])(
    'an employee opening %s is sent to My use cases',
    async (path) => {
      logInAs('employee')
      open(path)
      expect(await heading('My use cases')).toBeInTheDocument()
      expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument()
    },
  )

  test('a manager can open the dashboard and sees the manager links', async () => {
    logInAs('manager')
    open('/dashboard')
    expect(await heading('Dashboard')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Review' })).toBeInTheDocument()
  })

  test('an account without a profile gets a message and a way out', async () => {
    logInAs('employee')
    fake.profile = null
    open('/my-use-cases')
    expect(await heading('We could not load your account')).toBeInTheDocument()
  })
})

describe('log in and out', () => {
  test('a wrong password shows one general message', async () => {
    open('/login')
    await heading('Log in')
    await userEvent.type(screen.getByLabelText('Email'), 'a@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })

  test('logging in goes to the page first asked for, and log out returns to login', async () => {
    fake.profile = { full_name: 'Boss', role: 'manager' }
    open('/dashboard')
    await heading('Log in')
    await userEvent.type(screen.getByLabelText('Email'), 'm@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'right-password')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await heading('Dashboard')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await heading('Log in')).toBeInTheDocument()
  })
})

describe('sign up', () => {
  test('the eye button shows and hides the password', async () => {
    open('/signup')
    await heading('Sign up')
    const field = screen.getByLabelText('Password')
    expect(field).toHaveAttribute('type', 'password')
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(field).toHaveAttribute('type', 'text')
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(field).toHaveAttribute('type', 'password')
  })

  test('missing or invalid values are not sent', async () => {
    open('/signup')
    await heading('Sign up')
    await userEvent.type(screen.getByLabelText('Full name'), '   ')
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.type(screen.getByLabelText('Password'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByText('Enter your full name.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Use at least 6 characters.')).toBeInTheDocument()
    expect(supabase.auth.signUp).not.toHaveBeenCalled()
  })

  test('a valid sign-up lands on My use cases', async () => {
    open('/signup')
    await heading('Sign up')
    await userEvent.type(screen.getByLabelText('Full name'), ' Test Person ')
    await userEvent.type(screen.getByLabelText('Email'), 'new@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await heading('My use cases')).toBeInTheDocument()
    await waitFor(() =>
      expect(supabase.auth.signUp).toHaveBeenCalledWith(
        expect.objectContaining({ options: { data: { full_name: 'Test Person' } } }),
      ),
    )
  })
})
