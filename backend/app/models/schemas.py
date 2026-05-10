"""
models/schemas.py
Modelos Pydantic para validación de datos de entrada y salida.
"""
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


# ─── AUTH ────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1, description="Nombre de usuario")
    password: str = Field(..., min_length=1, description="Contraseña")


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=1, description="Nombre de usuario")
    email: EmailStr = Field(..., description="Correo electrónico válido")
    password: str = Field(..., description="Contraseña")

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8 or len(v) > 20:
            raise ValueError("La contraseña debe tener entre 8 y 20 caracteres.")
        if not re.search(r"[A-Z]", v):
            raise ValueError("La contraseña debe contener al menos una mayúscula.")
        if not re.search(r"[a-z]", v):
            raise ValueError("La contraseña debe contener al menos una minúscula.")
        if not re.search(r"\d", v):
            raise ValueError("La contraseña debe contener al menos un número.")
        return v


class LoginResponse(BaseModel):
    session_id: str
    username: str
    userid: str


class MessageResponse(BaseModel):
    status: str
    message: str


# ─── CLIENTES ─────────────────────────────────────────────────────────────────

class ClienteListadoRequest(BaseModel):
    identificacion: Optional[str] = Field(None, description="Filtro por identificación")
    nombre: Optional[str] = Field(None, description="Filtro por nombre")


class ClienteListItem(BaseModel):
    id: str
    identificacion: str
    nombre: str
    apellidos: str


class ClienteDetalle(BaseModel):
    id: str
    nombre: str
    apellidos: str
    identificacion: str
    celular: Optional[str] = None
    otroTelefono: Optional[str] = None
    direccion: Optional[str] = None
    fNacimiento: Optional[str] = None
    fAfiliacion: Optional[str] = None
    sexo: Optional[str] = None
    resennaPersonal: Optional[str] = None
    imagen: Optional[str] = None
    interesFK: Optional[str] = None
    usuarioId: Optional[str] = None


class ClienteCrearRequest(BaseModel):
    nombre: str = Field(..., max_length=50)
    apellidos: str = Field(..., max_length=100)
    identificacion: str = Field(..., max_length=20)
    telefonoCelular: str = Field(..., max_length=20)
    otroTelefono: str = Field(..., max_length=20)
    direccion: str = Field(..., max_length=200)
    fNacimiento: str = Field(..., description="Fecha en formato YYYY-MM-DD")
    fAfiliacion: str = Field(..., description="Fecha en formato YYYY-MM-DD")
    sexo: str = Field(..., max_length=1, pattern="^[MF]$")
    resenaPersonal: str = Field(..., max_length=200)
    imagen: Optional[str] = Field(None, description="Imagen en base64")
    interesFK: str = Field(..., description="ID del interés seleccionado")


class ClienteActualizarRequest(BaseModel):
    id: str
    nombre: str = Field(..., max_length=50)
    apellidos: str = Field(..., max_length=100)
    identificacion: str = Field(..., max_length=20)
    celular: str = Field(..., max_length=20)
    otroTelefono: str = Field(..., max_length=20)
    direccion: str = Field(..., max_length=200)
    fNacimiento: str
    fAfiliacion: str
    sexo: str = Field(..., max_length=1, pattern="^[MF]$")
    resennaPersonal: str = Field(..., max_length=200)
    imagen: Optional[str] = None
    interesFK: str
    usuarioId: str


# ─── INTERESES ────────────────────────────────────────────────────────────────

class Interes(BaseModel):
    id: str
    descripcion: str
