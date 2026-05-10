"""
database.py
Gestión de la conexión asíncrona con MongoDB usando Motor.
"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.config import settings

import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

class MongoDB:
    client: AsyncIOMotorClient | None = None
    db: AsyncIOMotorDatabase | None = None


mongo = MongoDB()


async def connect_db() -> None:
    """Establece la conexión con MongoDB al iniciar la aplicación."""
    mongo.client = AsyncIOMotorClient(settings.mongodb_url)
    mongo.db = mongo.client[settings.mongodb_db_name]
    # Verificar conexión
    await mongo.client.admin.command("ping")
    print(f"✅ Conectado a MongoDB: {settings.mongodb_db_name}")


async def close_db() -> None:
    """Cierra la conexión con MongoDB al detener la aplicación."""
    if mongo.client:
        mongo.client.close()
        print("🔌 Conexión a MongoDB cerrada.")


def get_db() -> AsyncIOMotorDatabase:
    """Devuelve la instancia de la base de datos para inyección de dependencias."""
    if mongo.db is None:
        raise RuntimeError("La base de datos no está conectada.")
    return mongo.db
