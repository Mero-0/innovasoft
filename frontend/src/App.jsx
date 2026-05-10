/**
 * App.jsx
 * Configuración central de rutas con React Router v6.
 * Separa rutas públicas (Login, Register) de rutas protegidas.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import PrivateRoute from './components/PrivateRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ConsultaClientes from './pages/ConsultaClientes'
import MantenimientoCliente from './pages/MantenimientoCliente'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Redirigir raíz a login */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Rutas protegidas */}
            <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
            <Route path="/clientes" element={<PrivateRoute><ConsultaClientes /></PrivateRoute>} />
            <Route path="/clientes/nuevo" element={<PrivateRoute><MantenimientoCliente /></PrivateRoute>} />
            <Route path="/clientes/:id/editar" element={<PrivateRoute><MantenimientoCliente /></PrivateRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
