# ingest_user_service.py
import os
import redis
import uuid
import json
from datetime import datetime, timezone # <--- Cambio 1: Importar timezone para evitar warnings futuros
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langchain_core.documents import Document
from langchain_redis import RedisVectorStore
from langchain_openai import OpenAIEmbeddings

# -----------------------------
# Configuración
# -----------------------------
load_dotenv()

REDIS_HOST = os.getenv("REDIS_HOST", "redis")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
API_KEY = os.getenv("OPENAI_API_KEY")
INDEX_NAME = "valdiv_ia"

# Cliente Redis
redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

embeddings = OpenAIEmbeddings(model="text-embedding-3-small", api_key=API_KEY)
vectorstore = RedisVectorStore(
    embeddings=embeddings,
    redis_client=redis_client,
    index_name=INDEX_NAME
)

app = FastAPI(title="Ingest User Service")

# -----------------------------
# Modelo de request
# -----------------------------
class UserIngestRequest(BaseModel):
    content: str
    categoria: str | None = "local_usuario"
    user_id: str | None = None
    fuente: str | None = "usuario"
    formato: str | None = "chat"
    extra_metadata: dict | None = None

# -----------------------------
# Función de ingesta (MEJORADA)
# -----------------------------
def ingest_user_info(
    content: str,
    categoria: str = "local_usuario",
    user_id: str | None = None,
    fuente: str = "usuario",
    formato: str = "chat",
    extra_metadata: dict | None = None,
):
    if not content.strip():
        raise HTTPException(status_code=400, detail="Contenido vacío")

    doc_id = str(uuid.uuid4())
    # Cambio 2: Uso de timezone.utc (datetime.utcnow() está deprecado en Python nuevos)
    timestamp = datetime.now(timezone.utc).isoformat()

    # Cambio 3: Limpieza del user_id
    # Si viene None, queda "". Si viene texto, le quitamos espacios extra.
    clean_user_id = str(user_id).strip() if user_id else ""

    # Construir metadata del documento
    info_data = {
        "id": doc_id,
        "content": content.strip(),
        "categoria": categoria,
        "fuente": fuente,
        "formato": formato,
        "user_id": clean_user_id, # Usamos el ID limpio
        "created_at": timestamp,
        "updated_at": timestamp,
    }

    # Agregar extra metadata si existe
    if extra_metadata:
        for k, v in extra_metadata.items():
            info_data[k] = json.dumps(v) if isinstance(v, (dict, list)) else str(v)

    # 1️⃣ Guardar información en Redis (Hash)
    info_key = f"info:user:{doc_id}"
    redis_client.hset(info_key, mapping=info_data)

    # 2️⃣ Guardar vector en RedisVectorStore
    # Importante: Langchain a veces duplica metadata, nos aseguramos de enviar la limpia
    doc = Document(page_content=content.strip(), metadata=info_data)
    vectorstore.add_documents([doc])

    return doc_id

# -----------------------------
# Endpoint FastAPI
# -----------------------------
@app.post("/ingest/user")
def ingest_user(req: UserIngestRequest):
    doc_id = ingest_user_info(
        content=req.content,
        categoria=req.categoria or "local_usuario",
        user_id=req.user_id,
        fuente=req.fuente or "usuario",
        formato=req.formato or "chat",
        extra_metadata=req.extra_metadata
    )
    return {"status": "ok", "doc_id": doc_id}# ingest_user_service.py
import os
import redis
import uuid
import json
from datetime import datetime, timezone # <--- Cambio 1: Importar timezone para evitar warnings futuros
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langchain_core.documents import Document
from langchain_redis import RedisVectorStore
from langchain_openai import OpenAIEmbeddings

# -----------------------------
# Configuración
# -----------------------------
load_dotenv()

REDIS_HOST = os.getenv("REDIS_HOST", "redis")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
API_KEY = os.getenv("OPENAI_API_KEY")
INDEX_NAME = "valdiv_ia"

# Cliente Redis
redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, decode_responses=True)

embeddings = OpenAIEmbeddings(model="text-embedding-3-small", api_key=API_KEY)
vectorstore = RedisVectorStore(
    embeddings=embeddings,
    redis_client=redis_client,
    index_name=INDEX_NAME
)

app = FastAPI(title="Ingest User Service")

# -----------------------------
# Modelo de request
# -----------------------------
class UserIngestRequest(BaseModel):
    content: str
    categoria: str | None = "local_usuario"
    user_id: str | None = None
    fuente: str | None = "usuario"
    formato: str | None = "chat"
    extra_metadata: dict | None = None

# -----------------------------
# Función de ingesta (MEJORADA)
# -----------------------------
def ingest_user_info(
    content: str,
    categoria: str = "local_usuario",
    user_id: str | None = None,
    fuente: str = "usuario",
    formato: str = "chat",
    extra_metadata: dict | None = None,
):
    if not content.strip():
        raise HTTPException(status_code=400, detail="Contenido vacío")

    doc_id = str(uuid.uuid4())
    # Cambio 2: Uso de timezone.utc (datetime.utcnow() está deprecado en Python nuevos)
    timestamp = datetime.now(timezone.utc).isoformat()

    # Cambio 3: Limpieza del user_id
    # Si viene None, queda "". Si viene texto, le quitamos espacios extra.
    clean_user_id = str(user_id).strip() if user_id else ""

    # Construir metadata del documento
    info_data = {
        "id": doc_id,
        "content": content.strip(),
        "categoria": categoria,
        "fuente": fuente,
        "formato": formato,
        "user_id": clean_user_id, # Usamos el ID limpio
        "created_at": timestamp,
        "updated_at": timestamp,
    }

    # Agregar extra metadata si existe
    if extra_metadata:
        for k, v in extra_metadata.items():
            info_data[k] = json.dumps(v) if isinstance(v, (dict, list)) else str(v)

    # 1️⃣ Guardar información en Redis (Hash)
    info_key = f"info:user:{doc_id}"
    redis_client.hset(info_key, mapping=info_data)

    # 2️⃣ Guardar vector en RedisVectorStore
    # Importante: Langchain a veces duplica metadata, nos aseguramos de enviar la limpia
    doc = Document(page_content=content.strip(), metadata=info_data)
    vectorstore.add_documents([doc])

    return doc_id

# -----------------------------
# Endpoint FastAPI
# -----------------------------
@app.post("/ingest/user")
def ingest_user(req: UserIngestRequest):
    doc_id = ingest_user_info(
        content=req.content,
        categoria=req.categoria or "local_usuario",
        user_id=req.user_id,
        fuente=req.fuente or "usuario",
        formato=req.formato or "chat",
        extra_metadata=req.extra_metadata
    )
    return {"status": "ok", "doc_id": doc_id}