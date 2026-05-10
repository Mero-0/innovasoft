"""
routers/dependencies.py
Dependencias reutilizables para validación de sesión en endpoints protegidos.
"""
from fastapi import Depends, Header, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.services.session_service import obtener_sesion


async def get_current_session(
    x_session_id: str = Header(..., alias="X-Session-ID"),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    """
    Valida que el session_id exista en MongoDB.
    Retorna el documento de sesión (con token, userid, username).
    Lanza 401 si la sesión no existe o expiró.
    """
    session = await obtener_sesion(db, x_session_id)
    if not session:
        raise HTTPException(
            status_code=401,
            detail="Sesión inválida o expirada. Por favor inicie sesión nuevamente.",
        )
    return session
