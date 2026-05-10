"""
main.py
Punto de entrada principal de la API local (FastAPI).
Arquitectura: React JS → API Local (FastAPI) → API Innovasoft / MongoDB
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import connect_db, close_db
from app.routers import auth, clientes, intereses


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Gestiona el ciclo de vida de la aplicación: conecta y desconecta MongoDB."""
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="Innovasoft - API Local",
    description=(
        "API intermediaria entre el frontend React y la API oficial de Innovasoft. "
        "Gestiona sesiones en MongoDB y consume Innovasoft mediante httpx asíncrono."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs" if settings.is_development else None,
    redoc_url="/redoc" if settings.is_development else None,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── MANEJO GLOBAL DE EXCEPCIONES ─────────────────────────────────────────────
from fastapi.exceptions import HTTPException as FastAPIHTTPException

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    if isinstance(exc, FastAPIHTTPException):
        raise exc
    return JSONResponse(
        status_code=500,
        content={"detail": "Ocurrió un inconveniente con la transacción. Intente nuevamente."},
    )


# ─── ROUTERS ──────────────────────────────────────────────────────────────────
app.include_router(auth.router, prefix="/api")
app.include_router(clientes.router, prefix="/api")
app.include_router(intereses.router, prefix="/api")


@app.get("/", tags=["Health"])
async def health_check():
    return {"status": "ok", "app": "Innovasoft API Local", "version": "1.0.0"}
