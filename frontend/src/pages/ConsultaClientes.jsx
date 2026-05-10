/**
 * pages/ConsultaClientes.jsx
 * Listado de clientes con filtros, acciones de editar/eliminar y modal de confirmación.
 */
import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/apiClient'
import { useToast } from '../context/ToastContext'
import Layout from '../components/Layout'

export default function ConsultaClientes() {
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [filters, setFilters] = useState({ nombre: '', identificacion: '' })
  const [clientes, setClientes] = useState([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  // Modal de confirmación de eliminación
  const [deleteModal, setDeleteModal] = useState({ open: false, cliente: null })
  const [deleting, setDeleting] = useState(false)

  const handleSearch = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await apiClient.post('/clientes/listado', {
        nombre: filters.nombre || undefined,
        identificacion: filters.identificacion || undefined,
      })
      setClientes(data)
      setSearched(true)
    } catch (err) {
      showToast('Ocurrió un inconveniente al obtener los clientes.', 'error')
    } finally {
      setLoading(false)
    }
  }, [filters, showToast])

  const openDeleteModal = (cliente) => setDeleteModal({ open: true, cliente })
  const closeDeleteModal = () => setDeleteModal({ open: false, cliente: null })

  const handleDelete = async () => {
    if (!deleteModal.cliente) return
    setDeleting(true)
    try {
      await apiClient.delete(`/clientes/eliminar/${deleteModal.cliente.id}`)
      showToast('Cliente eliminado correctamente.', 'success')
      setClientes((prev) => prev.filter((c) => c.id !== deleteModal.cliente.id))
      closeDeleteModal()
    } catch (err) {
      showToast('Ocurrió un inconveniente al eliminar el cliente.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <Layout>
      <div className="card">
        {/* Header */}
        <div className="card-header">
          <div className="card-title">
            <span className="card-title-dot" />
            Consulta de clientes
          </div>
          <div className="section-actions">
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/clientes/nuevo')}>
              <PlusIcon /> Agregar
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/home')}>
              <BackIcon /> Regresar
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="filters-bar">
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input
              className="form-control"
              placeholder="Buscar por nombre..."
              value={filters.nombre}
              onChange={(e) => setFilters((p) => ({ ...p, nombre: e.target.value }))}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Identificación</label>
            <input
              className="form-control"
              placeholder="Buscar por identificación..."
              value={filters.identificacion}
              onChange={(e) => setFilters((p) => ({ ...p, identificacion: e.target.value }))}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div style={{ flexShrink: 0 }}>
            <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
              {loading ? <span className="spinner" /> : <SearchIcon />}
              {loading ? '' : 'Buscar'}
            </button>
          </div>
        </div>

        {/* Tabla */}
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <div className="loading-state"><span className="spinner" style={{ width: 36, height: 36, borderColor: 'var(--gray-100)', borderTopColor: 'var(--orange)' }} /></div>
          ) : !searched ? (
            <div className="empty-state">
              <SearchIcon size={40} color="var(--gray-100)" />
              <p>Use el buscador para listar los clientes.</p>
            </div>
          ) : clientes.length === 0 ? (
            <div className="empty-state">
              <p>No se encontraron clientes con los filtros aplicados.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Identificación</th>
                    <th>Nombre completo</th>
                    <th style={{ width: 110, textAlign: 'center' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((c) => (
                    <tr key={c.id}>
                      <td>{c.identificacion}</td>
                      <td className="bold">{c.nombre} {c.apellidos}</td>
                      <td>
                        <div className="td-actions" style={{ justifyContent: 'center' }}>
                          <button
                            className="btn-icon edit"
                            title="Editar cliente"
                            onClick={() => navigate(`/clientes/${c.id}/editar`)}
                          >
                            <EditIcon />
                          </button>
                          <button
                            className="btn-icon delete"
                            title="Eliminar cliente"
                            onClick={() => openDeleteModal(c)}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmación */}
      {deleteModal.open && (
        <div className="modal-overlay">
          <div className="modal">
            <h3 className="modal-title">Confirmar eliminación</h3>
            <p className="modal-text">
              ¿Está seguro que desea eliminar al cliente{' '}
              <strong>{deleteModal.cliente?.nombre} {deleteModal.cliente?.apellidos}</strong>?
              Esta acción no se puede deshacer.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeDeleteModal} disabled={deleting}>
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? <span className="spinner" /> : <TrashIcon />}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const BackIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)
const SearchIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
)
const EditIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)
const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
)
