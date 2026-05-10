"""
services/session_service.py
Gestión de sesiones y log de operaciones en MongoDB.

Colección 'sesiones':
  - token, userid, username, login_timestamp

Colección 'operaciones':
  - accion, usuario, cliente_id, timestamp, resultado
"""
import uuid
from datetime import datetime, timezone

from motor.motor_asyncio import AsyncIOMotorDatabase


# ─── SESIONES ─────────────────────────────────────────────────────────────────

async def crear_sesion(
    db: AsyncIOMotorDatabase,
    token: str,
    userid: str,
    username: str,
) -> str:
    """
    Crea un documento de sesión en MongoDB y retorna el session_id generado.
    """
    session_id = str(uuid.uuid4())
    documento = {
        "session_id": session_id,
        "token": token,
        "userid": userid,
        "username": username,
        "login_timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await db["sesiones"].insert_one(documento)
    return session_id


async def obtener_sesion(
    db: AsyncIOMotorDatabase, session_id: str
) -> dict | None:
    """
    Busca y retorna el documento de sesión asociado al session_id.
    Retorna None si no existe.
    """
    return await db["sesiones"].find_one(
        {"session_id": session_id}, {"_id": 0}
    )


async def eliminar_sesion(
    db: AsyncIOMotorDatabase, session_id: str
) -> bool:
    """
    Elimina el documento de sesión (cierre de sesión).
    Retorna True si se eliminó, False si no existía.
    """
    result = await db["sesiones"].delete_one({"session_id": session_id})
    return result.deleted_count > 0


# ─── OPERACIONES ──────────────────────────────────────────────────────────────

async def registrar_operacion(
    db: AsyncIOMotorDatabase,
    accion: str,
    username: str,
    cliente_id: str,
    resultado: int,
) -> None:
    """
    Registra un log de operación CRUD en la colección 'operaciones'.

    Args:
        accion: 'CREAR' | 'ACTUALIZAR' | 'ELIMINAR'
        username: Usuario que ejecutó la acción.
        cliente_id: ID del cliente afectado.
        resultado: Código HTTP de respuesta de la API de Innovasoft.
    """
    documento = {
        "accion": accion,
        "usuario": username,
        "cliente_id": cliente_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "resultado": resultado,
    }
    await db["operaciones"].insert_one(documento)
