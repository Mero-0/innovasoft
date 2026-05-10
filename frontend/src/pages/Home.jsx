/**
 * pages/Home.jsx
 * Página principal post-login.
 * Muestra bienvenida y acceso directo a Consulta de Clientes.
 */
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <Layout>
      <div className="home-welcome">
        <div>
          <h1>Bienvenido</h1>
          <p>Hola, <strong>{user?.username}</strong>. Seleccione una opción para continuar.</p>
        </div>

        <div className="home-cards">
          <div className="home-card" onClick={() => navigate('/clientes')}>
            <div className="home-card-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span className="home-card-label">Consulta Clientes</span>
          </div>
        </div>
      </div>
    </Layout>
  )
}
