import os
import redis
import uuid
from datetime import datetime
from langchain_core.documents import Document
from langchain_redis import RedisVectorStore
from langchain_openai import OpenAIEmbeddings

REDIS_HOST = "redis"
REDIS_PORT = 6379
INDEX_NAME = "valdiv_ia"


def ingest_user_info(
    *,
    content: str,
    categoria: str = "local_usuario",
    user_id: str | None = None,
    fuente: str = "usuario",
    formato: str = "chat",
    extra_metadata: dict | None = None,
):
    if not content or not content.strip():
        raise ValueError("Contenido vacío")

    redis_client = redis.Redis(
        host=REDIS_HOST,
        port=REDIS_PORT,
        decode_responses=True
    )

    # ---------- ID único ----------
    doc_id = str(uuid.uuid4())

    created_at = datetime.utcnow().isoformat()

    # ---------- 1. Guardar info normal ----------
    info_key = f"info:local:{doc_id}"

    info_data = {
        "id": doc_id,
        "content": content.strip(),
        "categoria": categoria,
        "fuente": fuente,
        "formato": formato,
        "user_id": user_id or "",
        "created_at": created_at,
    }

    if extra_metadata:
        for k, v in extra_metadata.items():
            info_data[k] = str(v)

    redis_client.hset(info_key, mapping=info_data)

    # ---------- 2. Guardar vector ----------
    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small",
        api_key=os.getenv("OPENAI_API_KEY")
    )

    vectorstore = RedisVectorStore(
        embeddings=embeddings,
        redis_client=redis_client,
        index_name=INDEX_NAME
    )

    doc = Document(
        page_content=content.strip(),
        metadata={
            "doc_id": doc_id,
            "categoria": categoria,
            "fuente": fuente,
            "formato": formato,
            "user_id": user_id,
            "created_at": created_at
        }
    )

    vectorstore.add_documents([doc])

    return doc_id
