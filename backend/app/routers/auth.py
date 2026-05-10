"""
routers/auth.py
Endpoints de autenticación: login, registro y logout.
"""
from fastapi import APIRouter, Depends, HTTPException, Header
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.database import get_db
from app.models.schemas import LoginRequest, RegisterRequest, LoginResponse, MessageResponse
from app.services import innovasoft as api
from app.services.session_service import crear_sesion, eliminar_sesion
from app.services.innovasoft import InnovasoftAPIError

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=LoginResponse)
async def login(
    body: LoginRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Autentica al usuario contra la API de Innovasoft.
    Persiste la sesión en MongoDB y retorna el session_id al frontend.
    """
    try:
        data = await api.login(body.username, body.password)
    except InnovasoftAPIError as e:
        raise HTTPException(status_code=e.status_code, detail="Credenciales incorrectos o usuario no encontrado.")

    token = data.get("token")
    userid = data.get("userid")
    username = data.get("username")

    if not token or not userid:
        raise HTTPException(status_code=500, detail="Respuesta inesperada del servidor de autenticación.")

    session_id = await crear_sesion(db, token=token, userid=userid, username=username)

    return LoginResponse(session_id=session_id, username=username, userid=userid)


@router.post("/register", response_model=MessageResponse)
async def register(body: RegisterRequest):
    """
    Registra un nuevo usuario en la API de Innovasoft.
    Las validaciones de contraseña se realizan en el modelo Pydantic.
    """
    try:
        data = await api.register(body.username, body.email, body.password)
    except InnovasoftAPIError as e:
        raise HTTPException(status_code=400, detail=e.detail)

    return MessageResponse(status="Success", message="Usuario creado correctamente.")


@router.post("/logout", response_model=MessageResponse)
async def logout(
    x_session_id: str = Header(..., alias="X-Session-ID"),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Cierra la sesión eliminando el documento de sesión de MongoDB.
    """
    eliminado = await eliminar_sesion(db, x_session_id)
    if not eliminado:
        raise HTTPException(status_code=404, detail="Sesión no encontrada.")
    return MessageResponse(status="Success", message="Sesión cerrada correctamente.")
