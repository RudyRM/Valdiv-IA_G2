from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import OpenAIEmbeddings
from langchain_redis import RedisVectorStore
from redis import Redis
from redis.commands.search.index_definition import IndexDefinition, IndexType
from redis.commands.search.query import Query
from redis.commands.search.field import TagField 
from dotenv import load_dotenv
import numpy as np
import os, re, unicodedata

load_dotenv()

REDIS_URL  = os.getenv("REDIS_URL", "redis://localhost:6379/0")
API_KEY    = os.getenv("OPENAI_API_KEY")
EMBED_MODEL = os.getenv("EMBED_MODEL", "text-embedding-3-small")
ALLOW_ORIGINS = os.getenv("ALLOW_ORIGINS", "*").split(",")

#---------------- Campos en el índice Redis ----------------
VECTOR_FIELD = "content_vector"
TEXT_FIELD = "text"
CATEGORIES_FIELD = "categories"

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
    categories: list[str] | None = [] 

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

def slugify(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode("ascii")
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    return s

def build_where_from_categories(cats: list[str]) -> str:
    """
    Recibe categorías 'humanas' (no-slug) y las convierte a slugs
    para comparar con lo que guardaste en Redis (TAG multi-valor).
    """
    if not cats or "Todo" in cats:
        return "*"
    slugs = [slugify(c) for c in cats if c and c.strip()]
    if not slugs:
        return "*"
    # OR con pipes: @categories:{movilidad|servicios_publicos}
    return f"@{CATEGORIES_FIELD}:{{{'|'.join(slugs)}}}"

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
    
    categories = req.categories or []   # ← nuevas categorías recibidas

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
            # 1) Filtro por categorías (recibidas no-slug → slug en la query)
            where = build_where_from_categories(categories)

            # 2) Embedding de la query -> bytes float32
            query_vec = np.array(emb.embed_query(q), dtype=np.float32).tobytes()
            k = req.k_per_index or 5

            # 3) KNN con filtro server-side
            query = (
                Query(f"{where}=>[KNN {k} @{VECTOR_FIELD} $BLOB AS vector_score]")
                .return_fields(TEXT_FIELD, "vector_score", "source", "folder", "chunk", CATEGORIES_FIELD)
                .sort_by("vector_score")
                .paging(0, k)
                .dialect(2)
            )

            res = r.ft(idx).search(query, query_params={"BLOB": query_vec})

            # 4) Fallback textual (mismo filtro) si KNN no devuelve nada
            if getattr(res, "total", 0) == 0:
                txt_q = (
                    Query(f"{where} @{TEXT_FIELD}:{q}")
                    .return_fields(TEXT_FIELD, "source", "folder", "chunk", CATEGORIES_FIELD)
                    .paging(0, k)
                    .dialect(2)
                )
                raw = r.ft(idx).search(txt_q)
                for doc in raw.docs:
                    doc_text = getattr(doc, TEXT_FIELD, "")
                    meta = {
                        "source": getattr(doc, "source", None),
                        "folder": getattr(doc, "folder", None),
                        "chunk": getattr(doc, "chunk", None),
                        CATEGORIES_FIELD: getattr(doc, CATEGORIES_FIELD, None),
                    }
                    results.append({
                        "index": idx,
                        "score": 0.5,
                        "text": doc_text,
                        "metadata": meta
                    })
                continue

            # 5) Mapear resultados KNN
            for doc in res.docs:
                doc_text = getattr(doc, TEXT_FIELD, "")
                score = float(getattr(doc, "vector_score", 0.0))
                meta = {
                    "source": getattr(doc, "source", None),
                    "folder": getattr(doc, "folder", None),
                    "chunk": getattr(doc, "chunk", None),
                    CATEGORIES_FIELD: getattr(doc, CATEGORIES_FIELD, None),
                }
                results.append({
                    "index": idx,
                    "score": score,
                    "text": doc_text,
                    "metadata": meta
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
