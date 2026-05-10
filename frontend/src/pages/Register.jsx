/**
 * pages/Register.jsx
 * Página de registro de usuarios.
 * Valida todos los campos según las reglas del negocio.
 */
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import apiClient from '../api/apiClient'
import { useToast } from '../context/ToastContext'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,20}$/

export default function Register() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.username.trim()) e.username = 'El nombre de usuario es requerido.'
    if (!form.email.trim()) {
      e.email = 'El correo electrónico es requerido.'
    } else if (!emailRegex.test(form.email)) {
      e.email = 'Ingrese un correo electrónico válido.'
    }
    if (!form.password) {
      e.password = 'La contraseña es requerida.'
    } else if (!passRegex.test(form.password)) {
      e.password = 'La contraseña debe tener entre 8 y 20 caracteres, con mayúscula, minúscula y número.'
    }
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
      await apiClient.post('/auth/register', form)
      showToast('Usuario creado correctamente. Inicie sesión.', 'success')
      navigate('/login')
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
        <p className="auth-title">Registro</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <input
              className={`form-control ${errors.username ? 'error' : ''}`}
              type="text"
              name="username"
              placeholder="Nombre Usuario *"
              value={form.username}
              onChange={handleChange}
            />
            {errors.username && <p className="field-error">{errors.username}</p>}
          </div>

          <div className="form-group">
            <input
              className={`form-control ${errors.email ? 'error' : ''}`}
              type="email"
              name="email"
              placeholder="Dirección de correo *"
              value={form.email}
              onChange={handleChange}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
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
              />
              <button type="button" className="input-icon" onClick={() => setShowPass((v) => !v)}>
                <EyeIcon show={showPass} />
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? <span className="spinner" /> : 'REGISTRARME'}
          </button>
        </form>

        <div className="auth-link">
          <p>¿Ya tiene cuenta? <Link to="/login">Inicie sesión</Link></p>
        </div>
      </div>
    </div>
  )
}

const EyeIcon = ({ show }) =>
  show ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
