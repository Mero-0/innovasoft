/**
 * context/AuthContext.jsx
 * Contexto global de autenticación.
 * Expone: user, login(), logout(), isAuthenticated
 */
import { createContext, useContext, useState, useCallback } from 'react'
import apiClient from '../api/apiClient'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const sessionId = localStorage.getItem('session_id')
    const username = localStorage.getItem('username')
    const userid = localStorage.getItem('userid')
    return sessionId ? { sessionId, username, userid } : null
  })

  const login = useCallback(async (username, password) => {
    const { data } = await apiClient.post('/auth/login', { username, password })
    localStorage.setItem('session_id', data.session_id)
    localStorage.setItem('username', data.username)
    localStorage.setItem('userid', data.userid)
    setUser({ sessionId: data.session_id, username: data.username, userid: data.userid })
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout')
    } catch (_) {
      // si la sesión ya no existe en el servidor, ignorar error
    } finally {
      localStorage.removeItem('session_id')
      localStorage.removeItem('username')
      localStorage.removeItem('userid')
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
