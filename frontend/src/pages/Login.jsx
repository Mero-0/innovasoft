/**
 * pages/Login.jsx
 * Página de inicio de sesión.
 * Valida campos, llama al API de autenticación y persiste la sesión.
 */
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const { login, isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: localStorage.getItem('remember_user') || '',
    password: '',
    remember: !!localStorage.getItem('remember_user'),
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  useEffect(() => {
    if (isAuthenticated) navigate('/home', { replace: true })
  }, [isAuthenticated, navigate])

  const validate = () => {
    const e = {}
    if (!form.username.trim()) e.username = 'El usuario es requerido.'
    if (!form.password.trim()) e.password = 'La contraseña es requerida.'
    return e
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e_ = validate()
    if (Object.keys(e_).length) { setErrors(e_); return }

    setLoading(true)
    try {
      await login(form.username.trim(), form.password)
      if (form.remember) {
        localStorage.setItem('remember_user', form.username.trim())
      } else {
        localStorage.removeItem('remember_user')
      }
      navigate('/home')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Ocurrió un inconveniente con la transacción.'
      showToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-badge">INNOVA<span>SOFT</span></div>
        </div>
        <p className="auth-title">Iniciar Sesión</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <input
              className={`form-control ${errors.username ? 'error' : ''}`}
              type="text"
              name="username"
              placeholder="Usuario *"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
            />
            {errors.username && <p className="field-error">{errors.username}</p>}
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <input
                className={`form-control ${errors.password ? 'error' : ''}`}
                type={showPass ? 'text' : 'password'}
                name="password"
                placeholder="Contraseña *"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <button type="button" className="input-icon" onClick={() => setShowPass((v) => !v)}>
                {showPass ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-check">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) => setForm((p) => ({ ...p, remember: e.target.checked }))}
              />
              Recuérdame
            </label>
          </div>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'INICIAR SESIÓN'}
          </button>
        </form>

        <div className="auth-link">
          <p>¿No tiene una cuenta? <Link to="/register">Regístrese</Link></p>
        </div>
      </div>
    </div>
  )
}

const Eye = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
const EyeOff = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
)
