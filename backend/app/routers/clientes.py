"""
routers/clientes.py
Endpoints para la gestión de clientes (CRUD).
Actúa como proxy entre el frontend React y la API de Innovasoft.
"""
from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.schemas import (
    ClienteListadoRequest,
    ClienteCrearRequest,
    ClienteActualizarRequest,
)
from app.routers.dependencies import get_current_session
from app.services import innovasoft as api
from app.services.session_service import registrar_operacion
from app.services.innovasoft import InnovasoftAPIError

router = APIRouter(prefix="/clientes", tags=["Clientes"])


@router.post("/listado")
async def listar_clientes(
    body: ClienteListadoRequest,
    session: dict = Depends(get_current_session),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Lista los clientes con filtros opcionales por nombre e identificación."""
    try:
        return await api.listar_clientes(
            token=session["token"],
            usuario_id=session["userid"],
            identificacion=body.identificacion,
            nombre=body.nombre,
        )
    except InnovasoftAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


@router.get("/{cliente_id}")
async def obtener_cliente(
    cliente_id: str,
    session: dict = Depends(get_current_session),
):
    """Obtiene el detalle completo de un cliente por su ID."""
    try:
        return await api.obtener_cliente(
            token=session["token"], cliente_id=cliente_id
        )
    except InnovasoftAPIError as e:
        raise HTTPException(status_code=e.status_code, detail=e.detail)


@router.post("/crear")
async def crear_cliente(
    body: ClienteCrearRequest,
    session: dict = Depends(get_current_session),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Crea un nuevo cliente. Registra la operación en MongoDB."""
    payload = body.model_dump()
    payload["celular"] = payload.pop("telefonoCelular", "")
    payload["resennaPersonal"] = payload.pop("resenaPersonal", "")
    payload["imagen"] = payload.get("imagen") or ""
    payload["usuarioId"] = session["userid"]

    status_code = 500
    try:
        result, status_code = await api.crear_cliente(
            token=session["token"], data=payload
        )
        return result
    except InnovasoftAPIError as e:
        status_code = e.status_code
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    finally:
        cliente_id = payload.get("identificacion", "N/A")
        await registrar_operacion(
            db,
            accion="CREAR",
            username=session["username"],
            cliente_id=cliente_id,
            resultado=status_code,
        )


@router.post("/actualizar")
async def actualizar_cliente(
    body: ClienteActualizarRequest,
    session: dict = Depends(get_current_session),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Actualiza un cliente existente. Registra la operación en MongoDB."""
    payload = body.model_dump()

    status_code = 500
    try:
        result, status_code = await api.actualizar_cliente(
            token=session["token"], data=payload
        )
        return result
    except InnovasoftAPIError as e:
        status_code = e.status_code
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    finally:
        await registrar_operacion(
            db,
            accion="ACTUALIZAR",
            username=session["username"],
            cliente_id=body.id,
            resultado=status_code,
        )


@router.delete("/eliminar/{cliente_id}")
async def eliminar_cliente(
    cliente_id: str,
    session: dict = Depends(get_current_session),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Elimina un cliente por su ID. Registra la operación en MongoDB."""
    status_code = 500
    try:
        result, status_code = await api.eliminar_cliente(
            token=session["token"], cliente_id=cliente_id
        )
        return result
    except InnovasoftAPIError as e:
        status_code = e.status_code
        raise HTTPException(status_code=e.status_code, detail=e.detail)
    finally:
        await registrar_operacion(
            db,
            accion="ELIMINAR",
            username=session["username"],
            cliente_id=cliente_id,
            resultado=status_code,
        )
