# databases/context_service/app.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import OpenAIEmbeddings
from langchain_redis import RedisVectorStore
from redis import Redis
from dotenv import load_dotenv
import os, json, re, unicodedata

load_dotenv()

REDIS_URL  = os.getenv("REDIS_URL", "redis://localhost:6379/0")
API_KEY    = os.getenv("OPENAI_API_KEY")
EMBED_MODEL = os.getenv("EMBED_MODEL", "text-embedding-3-small")
ALLOW_ORIGINS = os.getenv("ALLOW_ORIGINS", "*").split(",")

CATEGORIES_FIELD = "categories"

app = FastAPI(title="Valdiv-IA Context Service", version="1.1 (con categorías)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOW_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------- MODELOS -----------------------
class ContextReq(BaseModel):
    query: str
    k_per_index: int | None = 5
    max_total: int | None = 10
    per_doc_limit: int | None = 1200
    max_chars: int | None = 6000
    categories: list[str] | None = []  # ← añadido


class ContextResp(BaseModel):
    context: str
    chunks: list
    indexes_used: list
    total_chars: int


# ----------------------- UTILIDADES -----------------------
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
    """Convierte categorías humanas en una expresión FT.SEARCH compatible"""
    if not cats or "Todo" in cats:
        return ""
    slugs = [slugify(c) for c in cats if c.strip()]
    if not slugs:
        return ""
    return f"@{CATEGORIES_FIELD}:{{{'|'.join(slugs)}}}"


# ----------------------- ENDPOINTS -----------------------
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

    categories = req.categories or []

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
            # Crear vectorstore existente
            vs = RedisVectorStore.from_existing_index(
                embedding=emb,
                index_name=idx,
                redis_url=REDIS_URL
            )

            # Si hay categorías, filtramos manualmente los documentos del índice
            if categories:
                where = build_where_from_categories(categories)
                # Si where es vacío, es equivalente a sin filtro
                if where:
                    # Usamos búsqueda semántica + filtrado FT.SEARCH nativo
                    redis_conn = Redis.from_url(REDIS_URL)
                    query_vec = emb.embed_query(q)
                    blob = bytes(json.dumps(query_vec), "utf-8")
                    res = redis_conn.execute_command(
                        "FT.SEARCH",
                        idx,
                        f"{where}=>[KNN {req.k_per_index or 5} @content_vector $BLOB AS vector_score]",
                        "PARAMS", "2", "BLOB", blob,
                        "RETURN", "4", "text", "vector_score", "source", CATEGORIES_FIELD,
                        "SORTBY", "vector_score",
                        "LIMIT", "0", str(req.k_per_index or 5),
                        "DIALECT", "2"
                    )
                    # RediSearch devuelve lista: [count, doc1, doc2...]
                    # No nos complicamos, intentamos parsear
                    if isinstance(res, list) and len(res) > 1:
                        docs = res[1:]
                        for i in range(0, len(docs), 2):
                            doc_id = docs[i]
                            fields = docs[i+1]
                            text = fields.get("text", "")
                            results.append({
                                "index": idx,
                                "score": float(fields.get("vector_score", 0.0)),
                                "text": text,
                                "metadata": {"source": fields.get("source")}
                            })
                        continue  # no hacemos vs.similarity_search
            # Si no hay categorías o no hubo resultados, usamos el método normal
            hits = vs.similarity_search_with_score(q, k=req.k_per_index or 5)
            for doc, score in hits:
                results.append({
                    "index": idx,
                    "score": float(score),
                    "text": doc.page_content or "",
                    "metadata": doc.metadata or {}
                })
        except Exception as e:
            print(f"⚠️ Error en índice {idx}: {e}")
            continue

    if not results:
        return ContextResp(context="", chunks=[], indexes_used=indexes, total_chars=0)

    # Ordenar por similitud
    results.sort(key=lambda x: x["score"])

    # Armar contexto combinado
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
            "preview": frag
        })

    return ContextResp(
        context="\n---\n".join(parts),
        chunks=chunks,
        indexes_used=indexes,
        total_chars=total
    )
