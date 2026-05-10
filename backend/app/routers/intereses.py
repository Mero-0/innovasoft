"""
routers/intereses.py
Endpoint para obtener el listado de intereses disponibles.
"""
from fastapi import APIRouter, Depends, HTTPException

from app.routers.dependencies import get_current_session
from app.services import innovasoft as api
from app.services.innovasoft import InnovasoftAPIError

router = APIRouter(prefix="/intereses", tags=["Intereses"])


@router.get("/listado")
async def listar_intereses(session: dict = Depends(get_current_session)):
    """Retorna el listado de intereses desde la API de Innovasoft."""
    try:
        return await api.listar_intereses(token=session["token"])
    except InnovasoftAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)
