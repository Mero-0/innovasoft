"""
services/innovasoft.py
Cliente HTTP asíncrono para consumir la API de Innovasoft.
Todas las peticiones se realizan mediante httpx en modo asíncrono.
"""
import httpx
from typing import Any

from app.config import settings


class InnovasoftAPIError(Exception):
    """Excepción personalizada para errores del API de Innovasoft."""
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


def _build_url(path: str) -> str:
    """Construye la URL completa combinando la base con el path del endpoint."""
    base = settings.innovasoft_base_url.rstrip("/")
    path = path.lstrip("/")
    return f"{base}/{path}"


def _auth_headers(token: str) -> dict[str, str]:
    """Genera los headers de autorización Bearer Token."""
    return {"Authorization": f"Bearer {token}"}


from fastapi import HTTPException
import httpx
from typing import Any

async def _handle_response(response: httpx.Response) -> Any:
    """Valida la respuesta HTTP y retorna el JSON o lanza excepción."""
    try:
        data = response.json()
    except Exception:
        data = {"message": response.text}
    if response.status_code in (200, 201):
        return data
    print("🔥 API ERROR:", data)
    raise HTTPException(
        status_code=response.status_code,
        detail=data.get("message", "Error en la API de Innovasoft"),
    )

# ─── AUTH ────────────────────────────────────────────────────────────────────

async def login(username: str, password: str) -> dict:
    """Autentica al usuario en la API de Innovasoft."""
    url = _build_url("api/Authenticate/login")
    payload = {"username": username, "password": password}
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=payload)
    print("LOGIN PAYLOAD:", payload)
    return await _handle_response(response)


async def register(username: str, email: str, password: str) -> dict:
    url = _build_url("api/Authenticate/register")
    payload = {"username": username, "email": email, "password": password}

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=payload)

    print("STATUS:", response.status_code)
    print("RESPONSE:", response.text)

    return await _handle_response(response)


# ─── CLIENTES ─────────────────────────────────────────────────────────────────

async def listar_clientes(
    token: str,
    usuario_id: str,
    identificacion: str | None = None,
    nombre: str | None = None,
) -> list[dict]:
    """Obtiene el listado de clientes filtrado opcionalmente."""
    url = _build_url("api/Cliente/Listado")
    payload = {
        "usuarioId": usuario_id,
        "identificacion": identificacion or "",
        "nombre": nombre or "",
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            url, json=payload, headers=_auth_headers(token)
        )
    return await _handle_response(response)


async def obtener_cliente(token: str, cliente_id: str) -> dict:
    """Obtiene el detalle de un cliente por su ID."""
    url = _build_url(f"api/Cliente/Obtener/{cliente_id}")
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(url, headers=_auth_headers(token))
    return await _handle_response(response)


async def crear_cliente(token: str, data: dict) -> tuple[dict, int]:
    url = _build_url("api/Cliente/Crear")
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=data, headers=_auth_headers(token))
    print("📦 PAYLOAD ENVIADO:", data)
    print("📨 RESPUESTA INNOVASOFT:", response.status_code, response.text)
    return await _handle_response(response), response.status_code


async def actualizar_cliente(token: str, data: dict) -> tuple[dict, int]:
    """Actualiza un cliente existente. Retorna (respuesta, status_code)."""
    url = _build_url("api/Cliente/Actualizar")
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=data, headers=_auth_headers(token))
    return await _handle_response(response), response.status_code


async def eliminar_cliente(token: str, cliente_id: str) -> tuple[dict, int]:
    """Elimina un cliente por su ID. Retorna (respuesta, status_code)."""
    url = _build_url(f"api/Cliente/Eliminar/{cliente_id}")
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.delete(url, headers=_auth_headers(token))
    return await _handle_response(response), response.status_code


# ─── INTERESES ────────────────────────────────────────────────────────────────

async def listar_intereses(token: str) -> list[dict]:
    """Obtiene el listado de intereses disponibles."""
    url = _build_url("api/Intereses/Listado")
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(url, headers=_auth_headers(token))
    return await _handle_response(response)
