/**
 * api/apiClient.js
 * Cliente HTTP centralizado (axios) para consumir la API local (FastAPI).
 * Inyecta automáticamente el X-Session-ID en cada petición autenticada.
 */
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── INTERCEPTOR: agrega el session_id en cada petición ───────────────────────
apiClient.interceptors.request.use((config) => {
  const sessionId = localStorage.getItem('session_id')
  if (sessionId) {
    config.headers['X-Session-ID'] = sessionId
  }
  return config
})

// ─── INTERCEPTOR: manejo global de errores ────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Sesión expirada → limpiar storage y redirigir
      localStorage.removeItem('session_id')
      localStorage.removeItem('username')
      localStorage.removeItem('userid')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
