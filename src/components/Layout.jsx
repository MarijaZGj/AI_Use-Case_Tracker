import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import Button from './Button.jsx'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'

const links = [
  { to: '/my-use-cases', label: 'My use cases' },
  { to: '/review', label: 'Review', managerOnly: true },
  { to: '/dashboard', label: 'Dashboard', managerOnly: true },
]

export default function Layout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  async function logOut() {
    await signOut()
    // Forget the page we were on, so the next login starts at My use cases.
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-5xl px-4 pt-4">
        <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border border-ink/10 bg-white px-4 py-3">
          <Logo />
          <ul className="flex flex-wrap gap-1">
            {links
              .filter((link) => !link.managerOnly || profile.role === 'manager')
              .map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `block rounded-full px-4 py-1.5 ${isActive ? 'bg-purple font-semibold' : 'hover:bg-page'}`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
          </ul>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-ink/70">{profile.full_name}</span>
            <Button onClick={logOut}>Log out</Button>
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
