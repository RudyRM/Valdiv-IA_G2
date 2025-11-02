from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import OpenAIEmbeddings
from langchain_redis import RedisVectorStore
from redis import Redis
from redis.commands.search.query import Query
from dotenv import load_dotenv
import os, re, unicodedata

load_dotenv()

REDIS_URL  = os.getenv("REDIS_URL", "redis://localhost:6379/0")
API_KEY    = os.getenv("OPENAI_API_KEY")
EMBED_MODEL = os.getenv("EMBED_MODEL", "text-embedding-3-small")
ALLOW_ORIGINS = os.getenv("ALLOW_ORIGINS", "*").split(",")

app = FastAPI(title="Valdiv-IA Context Service", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOW_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ContextReq(BaseModel):
    query: str
    k_per_index: int | None = 5
    max_total: int | None = 10
    per_doc_limit: int | None = 1200
    max_chars: int | None = 6000

class ContextResp(BaseModel):
    context: str
    chunks: list
    indexes_used: list
    total_chars: int

def clean_text(s: str) -> str:
    if not s:
        return s
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

@app.get("/health")
def health():
    ok = bool(API_KEY)
    try:
        r = Redis.from_url(REDIS_URL)
        idx = r.execute_command("FT._LIST")
        return {"status": "ok", "openai_key": ok, "indexes": [i.decode() for i in idx]}
    except Exception as e:
        return {"status": "degraded", "openai_key": ok, "error": str(e)}

@app.post("/context", response_model=ContextResp)
def context(req: ContextReq):
    if not API_KEY:
        raise HTTPException(500, "OPENAI_API_KEY no configurada")

    q = (req.query or "").strip()
    if not q:
        raise HTTPException(400, "query vacío")

    emb = OpenAIEmbeddings(model=EMBED_MODEL, api_key=API_KEY)

    try:
        r = Redis.from_url(REDIS_URL)
        indexes = [n.decode() for n in r.execute_command("FT._LIST")]
        if not indexes:
            return ContextResp(context="", chunks=[], indexes_used=[], total_chars=0)
    except Exception as e:
        raise HTTPException(500, f"No se pudo listar índices: {e}")

    results = []

    for idx in indexes:
        try:
            vs = RedisVectorStore.from_existing_index(
                embedding=emb,
                index_name=idx,
                redis_url=REDIS_URL
            )

            # 🔹 Primero: búsqueda semántica
            hits = vs.similarity_search_with_score(q, k=req.k_per_index or 5)

            # 🔹 Si no hay resultados, intentar búsqueda textual directa
            if not hits:
                query = Query(f"@text:{q}").paging(0, req.k_per_index or 5)
                raw = r.ft(idx).search(query)
                for doc in raw.docs:
                    results.append({
                        "index": idx,
                        "score": 0.5,
                        "text": getattr(doc, "text", ""),
                        "metadata": {}
                    })

            for doc, score in hits:
                results.append({
                    "index": idx,
                    "score": float(score),
                    "text": doc.page_content or "",
                    "metadata": doc.metadata or {}
                })

        except Exception as e:
            print(f"⚠️ Error al buscar en {idx}: {e}")
            continue

    if not results:
        return ContextResp(context="", chunks=[], indexes_used=indexes, total_chars=0)

    # Ordenar por similitud
    results.sort(key=lambda x: x["score"])

    parts, chunks, total = [], [], 0
    max_total = req.max_total or 10
    per_doc_limit = req.per_doc_limit or 1200
    max_chars = req.max_chars or 6000

    for item in results[:max_total]:
        frag = clean_text(item["text"])[:per_doc_limit]
        if not frag:
            continue
        src = item["metadata"].get("source", "desconocido")
        block = f"[FUENTE: {src}]\n{frag}\n"
        if total + len(block) > max_chars:
            break
        parts.append(block)
        total += len(block)
        chunks.append({
            "index": item["index"],
            "score": item["score"],
            "source": src,
            "folder": item["metadata"].get("folder"),
            "chunk": item["metadata"].get("chunk"),
            "preview": frag
        })

    return ContextResp(
        context="\n---\n".join(parts),
        chunks=chunks,
        indexes_used=indexes,
        total_chars=total
    )
