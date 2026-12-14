import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider.jsx'
import { GuestOnly, RequireAuth, RequireManager } from './auth/guards.jsx'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'
import MyUseCases from './pages/MyUseCases.jsx'
import Review from './pages/Review.jsx'
import Signup from './pages/Signup.jsx'
import UseCaseEditor from './pages/UseCaseEditor.jsx'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route path="/my-use-cases" element={<MyUseCases />} />
            <Route path="/my-use-cases/new" element={<UseCaseEditor />} />
            <Route path="/my-use-cases/:id/edit" element={<UseCaseEditor />} />
            <Route element={<RequireManager />}>
              <Route path="/review" element={<Review />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/my-use-cases" replace />} />
      </Routes>
    </AuthProvider>
  )
}
