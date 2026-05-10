/**
 * components/Layout.jsx
 * Layout principal post-login: topbar fija + sidebar lateral + contenido.
 */
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    showToast('Sesión cerrada correctamente.', 'info')
    navigate('/login')
  }

  const isActive = (path) => location.pathname.startsWith(path)

  return (
    <div className="app-layout">
      {/* ── TOP BAR ── */}
      <header className="topbar">
        <div className="topbar-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
          </svg>
          COMPANIA <span>PRUEBA</span>
        </div>
        <div className="topbar-spacer" />
        <div className="topbar-user">
          <span className="username">{user?.username}</span>
          <button className="btn-logout" onClick={handleLogout} title="Cerrar sesión">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-profile">
          <div className="avatar">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <div className="sidebar-username">{user?.username}</div>
        </div>

        <div className="sidebar-menu-title">Menú</div>
        <nav className="sidebar-nav">
          <button
            className={`nav-link ${location.pathname === '/home' ? 'active' : ''}`}
            onClick={() => navigate('/home')}
          >
            <span className="nav-badge">IN</span>
            Inicio
          </button>
          <button
            className={`nav-link ${isActive('/clientes') ? 'active' : ''}`}
            onClick={() => navigate('/clientes')}
          >
            <span className="nav-badge">CC</span>
            Consulta Clientes
          </button>
        </nav>
      </aside>

      {/* ── MAIN ── */}
      <main className="main-content">{children}</main>
    </div>
  )
}
