/**
 * pages/NotFound.jsx
 * Página de error 404 para rutas no existentes.
 */
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'

function ErrorContent() {
  const navigate = useNavigate()
  return (
    <div className="error-page">
      <div className="error-404">
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="#F37529" strokeWidth="1.5" style={{ marginBottom: 8 }}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        404
      </div>
      <h2>Oops... Page Not Found!</h2>
      <p style={{ color: 'var(--gray-400)', fontSize: 14 }}>
        La página que busca no existe o fue movida.
      </p>
      <button className="btn btn-primary" onClick={() => navigate('/home')}>
        Volver al inicio
      </button>
    </div>
  )
}

export default function NotFound() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return (
      <Layout>
        <ErrorContent />
      </Layout>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gray-bg)' }}>
      <ErrorContent />
    </div>
  )
}
