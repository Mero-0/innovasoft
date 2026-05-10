# Innovasoft – Gestión de Clientes

Sistema fullstack de mantenimiento de clientes desarrollado como prueba técnica para **Innovasoft S.A.**

## Arquitectura

```
React JS → API Local (FastAPI) → API Innovasoft + MongoDB Atlas
```

---

## Requisitos previos

| Herramienta | Versión mínima |
|-------------|----------------|
| Python | 3.10+ |
| Node.js | 18+ |
| Cuenta MongoDB Atlas (gratuita) | — |

---

## 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/TU_REPO.git
cd innovasoft
```

---

## 2. Configurar el Backend

```bash
cd backend
```

### Crear y activar entorno virtual

```bash
# Crear el venv
python -m venv venv

# Activar en Windows (PowerShell)
.\venv\Scripts\Activate.ps1

# Activar en Linux / macOS
source venv/bin/activate
```

### Instalar dependencias

```bash
pip install -r requirements.txt
```

### Variables de entorno

```bash
cp .env.example .env
```

Abrí el archivo `.env` y completá con tus datos:

```env
APP_ENV=development
INNOVASOFT_BASE_URL=https://pruebareactjs.test-class.com/Api
MONGODB_URL=mongodb+srv://USUARIO:PASSWORD@cluster.mongodb.net/?appName=NombreCluster
MONGODB_DB_NAME=innovasoft_db
CORS_ORIGINS=http://localhost:5173
```

> **Nota:** `MONGODB_URL` debe ser el connection string de tu cluster de MongoDB Atlas con la contraseña real en lugar de `<db_password>`.

### Iniciar el servidor

```bash
uvicorn app.main:app --reload
```

- API disponible en: `http://localhost:8000`
- Documentación Swagger: `http://localhost:8000/docs`

---

## 3. Configurar el Frontend

Abrí una nueva terminal:

```bash
cd frontend
npm install
npm run dev
```

- Aplicación disponible en: `http://localhost:5173`

---

## 4. Uso de la aplicación

1. Abrí `http://localhost:5173` en el browser
2. Registrá un usuario nuevo en `/register`
3. Iniciá sesión en `/login`
4. Desde el **Home** accedé a **Consulta Clientes**
5. Podés **buscar**, **crear**, **editar** y **eliminar** clientes

---

## Estructura del proyecto

```
innovasoft/
├── backend/
│   ├── app/
│   │   ├── main.py                  # Punto de entrada FastAPI
│   │   ├── config.py                # Configuración centralizada (pydantic-settings)
│   │   ├── database.py              # Conexión async a MongoDB (Motor)
│   │   ├── models/
│   │   │   └── schemas.py           # Modelos Pydantic con validaciones
│   │   ├── routers/
│   │   │   ├── auth.py              # Login, Register, Logout
│   │   │   ├── clientes.py          # CRUD Clientes
│   │   │   ├── intereses.py         # Listado de Intereses
│   │   │   └── dependencies.py      # Validación de sesión
│   │   └── services/
│   │       ├── innovasoft.py        # Cliente httpx async → API Innovasoft
│   │       └── session_service.py   # Gestión de sesiones y logs en MongoDB
│   ├── .env.example
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx                  # Configuración de rutas (React Router v6)
    │   ├── index.css                # Design system corporativo
    │   ├── api/
    │   │   └── apiClient.js         # Axios con interceptores (session_id automático)
    │   ├── context/
    │   │   ├── AuthContext.jsx      # Estado global de autenticación
    │   │   └── ToastContext.jsx     # Sistema de notificaciones toast
    │   ├── components/
    │   │   ├── Layout.jsx           # Topbar + Sidebar reutilizable
    │   │   └── PrivateRoute.jsx     # Protección de rutas
    │   └── pages/
    │       ├── Login.jsx            # Inicio de sesión con "Recuérdame"
    │       ├── Register.jsx         # Registro con validaciones
    │       ├── Home.jsx             # Pantalla de bienvenida
    │       ├── NotFound.jsx         # Página 404
    │       ├── ConsultaClientes.jsx         # Listado, filtros, eliminar
    │       └── MantenimientoCliente.jsx     # Crear / Editar cliente
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## Endpoints API Local

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/auth/login | Iniciar sesión |
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/logout | Cerrar sesión |
| POST | /api/clientes/listado | Listar clientes con filtros |
| GET | /api/clientes/{id} | Obtener detalle de cliente |
| POST | /api/clientes/crear | Crear nuevo cliente |
| POST | /api/clientes/actualizar | Actualizar cliente existente |
| DELETE | /api/clientes/eliminar/{id} | Eliminar cliente |
| GET | /api/intereses/listado | Listar intereses disponibles |

> Todos los endpoints de clientes e intereses requieren el header `X-Session-ID`.

---

## Páginas del Frontend

| Ruta | Página | Acceso |
|------|--------|--------|
| /login | Inicio de sesión | Público |
| /register | Registro de usuario | Público |
| /home | Pantalla de bienvenida | Autenticado |
| /clientes | Consulta de clientes | Autenticado |
| /clientes/nuevo | Crear cliente | Autenticado |
| /clientes/:id/editar | Editar cliente | Autenticado |
| * | Página 404 | Todos |

---

## Colecciones MongoDB

### `sesiones`
Creada al hacer login exitoso, eliminada al cerrar sesión.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| session_id | string | UUID único de sesión |
| token | string | JWT retornado por Innovasoft |
| userid | string | ID del usuario en Innovasoft |
| username | string | Nombre del usuario autenticado |
| login_timestamp | string | Fecha y hora en formato ISO 8601 |

### `operaciones`
Log de cada operación CRUD ejecutada sobre clientes.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| accion | string | CREAR / ACTUALIZAR / ELIMINAR |
| usuario | string | Username que ejecutó la acción |
| cliente_id | string | ID del cliente afectado |
| timestamp | string | Fecha y hora en formato ISO 8601 |
| resultado | integer | Código HTTP de respuesta de Innovasoft |

---

## Tecnologías utilizadas

| Capa | Tecnología |
|------|------------|
| Frontend | React 18 + Vite |
| Enrutamiento | React Router v6 |
| HTTP Client (frontend) | Axios |
| Backend | Python 3.10+ / FastAPI |
| HTTP Client (backend) | httpx (async) |
| Base de datos | MongoDB Atlas / Motor (async) |
| Validación | Pydantic v2 |
| Autenticación | JWT via Innovasoft API |
