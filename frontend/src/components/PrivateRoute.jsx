/**
 * components/PrivateRoute.jsx
 * Protege rutas que requieren autenticación.
 * Si no hay sesión activa, redirige a /login.
 */
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}
