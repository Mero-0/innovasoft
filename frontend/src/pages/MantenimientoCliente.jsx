/**
 * pages/MantenimientoCliente.jsx
 * Formulario para crear o editar un cliente.
 * Carga intereses, valida todos los campos y gestiona imagen en base64.
 */
import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import apiClient from '../api/apiClient'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Layout from '../components/Layout'

const REQUIRED = ['nombre', 'apellidos', 'identificacion', 'telefonoCelular', 'otroTelefono', 'direccion', 'fNacimiento', 'fAfiliacion', 'sexo', 'resenaPersonal', 'interesFK']

const empty = {
  nombre: '', apellidos: '', identificacion: '',
  telefonoCelular: '', otroTelefono: '', direccion: '',
  fNacimiento: '', fAfiliacion: '',
  sexo: '', resenaPersonal: '', imagen: '', interesFK: '',
}

export default function MantenimientoCliente() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()
  const imgRef = useRef()

  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [intereses, setIntereses] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  // Cargar intereses y (si es edición) los datos del cliente
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        const [intRes] = await Promise.all([
          apiClient.get('/intereses/listado'),
        ])
        setIntereses(intRes.data)

        if (isEdit) {
          const { data } = await apiClient.get(`/clientes/${id}`)
          setForm({
            nombre: data.nombre || '',
            apellidos: data.apellidos || '',
            identificacion: data.identificacion || '',
            telefonoCelular: data.telefonoCelular || '',
            otroTelefono: data.otroTelefono || '',
            direccion: data.direccion || '',
            fNacimiento: data.fNacimiento ? data.fNacimiento.split('T')[0] : '',
            fAfiliacion: data.fAfiliacion ? data.fAfiliacion.split('T')[0] : '',
            sexo: data.sexo || '',
            resenaPersonal: data.resenaPersonal || '',
            imagen: data.imagen || '',
            interesFK: data.interesesId || '',
          })
        }
      } catch {
        showToast('Ocurrió un inconveniente al cargar los datos.', 'error')
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [id, isEdit, showToast])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    setErrors((p) => ({ ...p, [name]: '' }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setForm((p) => ({ ...p, imagen: reader.result.split(',')[1] }))
    }
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const e = {}
    REQUIRED.forEach((field) => {
      if (!form[field]?.toString().trim()) e[field] = 'Campo requerido.'
    })
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e_ = validate()
    if (Object.keys(e_).length) { setErrors(e_); showToast('Complete todos los campos obligatorios.', 'error'); return }

    setSaving(true)
    try {
      if (isEdit) {
        await apiClient.post('/clientes/actualizar', {
          id,
          nombre: form.nombre,
          apellidos: form.apellidos,
          identificacion: form.identificacion,
          celular: form.telefonoCelular,
          otroTelefono: form.otroTelefono,
          direccion: form.direccion,
          fNacimiento: form.fNacimiento,
          fAfiliacion: form.fAfiliacion,
          sexo: form.sexo,
          resennaPersonal: form.resenaPersonal,
          imagen: form.imagen || null,
          interesFK: form.interesFK,
          usuarioId: user.userid,
        })
        showToast('Cliente actualizado correctamente.', 'success')
      } else {
        await apiClient.post('/clientes/crear', {
          ...form,
          imagen: form.imagen || null,
          usuarioId: user.userid,
        })
        showToast('Cliente creado correctamente.', 'success')
      }
      navigate('/clientes')
    } catch (err) {
      showToast('Ocurrió un inconveniente con la transacción.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <Layout>
      <div className="loading-state" style={{ paddingTop: 80 }}>
        <span className="spinner" style={{ width: 40, height: 40, borderColor: 'var(--gray-100)', borderTopColor: 'var(--orange)' }} />
      </div>
    </Layout>
  )

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <div className="maint-header">
            {/* Avatar / Image uploader */}
            <div
              className="img-uploader"
              onClick={() => imgRef.current.click()}
              title="Clic para cargar imagen"
            >
              {form.imagen ? (
                <img src={`data:image/jpeg;base64,${form.imagen}`} alt="Cliente" />
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" strokeWidth="1.5">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
              <input ref={imgRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
            </div>
            <div className="card-title">
              <span className="card-title-dot" />
              {isEdit ? 'Editar cliente' : 'Mantenimiento de clientes'}
            </div>
          </div>
          <div className="section-actions">
            <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={saving}>
              {saving ? <span className="spinner" /> : <SaveIcon />}
              Guardar
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/clientes')} disabled={saving}>
              <BackIcon /> Regresar
            </button>
          </div>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row-3">
              <Field label="Identificación *" error={errors.identificacion}>
                <input className={`form-control ${errors.identificacion ? 'error' : ''}`} name="identificacion" value={form.identificacion} onChange={handleChange} maxLength={20} />
              </Field>
              <Field label="Nombre *" error={errors.nombre}>
                <input className={`form-control ${errors.nombre ? 'error' : ''}`} name="nombre" value={form.nombre} onChange={handleChange} maxLength={50} />
              </Field>
              <Field label="Apellidos *" error={errors.apellidos}>
                <input className={`form-control ${errors.apellidos ? 'error' : ''}`} name="apellidos" value={form.apellidos} onChange={handleChange} maxLength={100} />
              </Field>
            </div>

            <div className="form-row-3">
              <Field label="Género *" error={errors.sexo}>
                <select className={`form-control form-select ${errors.sexo ? 'error' : ''}`} name="sexo" value={form.sexo} onChange={handleChange}>
                  <option value="">Seleccione</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </Field>
              <Field label="Fecha de Nacimiento *" error={errors.fNacimiento}>
                <input className={`form-control ${errors.fNacimiento ? 'error' : ''}`} type="date" name="fNacimiento" value={form.fNacimiento} onChange={handleChange} />
              </Field>
              <Field label="Fecha de Afiliación *" error={errors.fAfiliacion}>
                <input className={`form-control ${errors.fAfiliacion ? 'error' : ''}`} type="date" name="fAfiliacion" value={form.fAfiliacion} onChange={handleChange} />
              </Field>
            </div>

            <div className="form-row-3">
              <Field label="Teléfono Celular *" error={errors.telefonoCelular}>
                <input className={`form-control ${errors.telefonoCelular ? 'error' : ''}`} name="telefonoCelular" value={form.telefonoCelular} onChange={handleChange} maxLength={20} />
              </Field>
              <Field label="Teléfono Otro *" error={errors.otroTelefono}>
                <input className={`form-control ${errors.otroTelefono ? 'error' : ''}`} name="otroTelefono" value={form.otroTelefono} onChange={handleChange} maxLength={20} />
              </Field>
              <Field label="Intereses *" error={errors.interesFK}>
                <select className={`form-control form-select ${errors.interesFK ? 'error' : ''}`} name="interesFK" value={form.interesFK} onChange={handleChange}>
                  <option value="">Seleccione</option>
                  {intereses.map((i) => (
                    <option key={i.id} value={i.id}>{i.descripcion}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="form-group">
              <label className="form-label">Dirección *</label>
              <input className={`form-control ${errors.direccion ? 'error' : ''}`} name="direccion" value={form.direccion} onChange={handleChange} maxLength={200} />
              {errors.direccion && <p className="field-error">{errors.direccion}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Reseña Personal *</label>
              <textarea
                className={`form-control ${errors.resenaPersonal ? 'error' : ''}`}
                name="resenaPersonal"
                value={form.resenaPersonal}
                onChange={handleChange}
                maxLength={200}
                rows={3}
                style={{ resize: 'vertical' }}
              />
              {errors.resenaPersonal && <p className="field-error">{errors.resenaPersonal}</p>}
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

const SaveIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
)
const BackIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)
