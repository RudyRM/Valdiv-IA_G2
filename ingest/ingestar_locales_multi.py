#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ingesta de locales con categorías múltiples en RedisVectorStore.
- Recorre ./raw_files/<categoria_primaria>/**.txt
- Lee el contenido (vía utils_ingest.extract_text)
- Parsea "Tipo: ..." para aplicar reglas de categorías secundarias
- Sube chunks con metadatos: category_primary, categories (array), types, source, chunk, doc_id
Requisitos:
  pip install python-dotenv langchain-openai langchain-text-splitters langchain-redis redis
Variables de entorno:
  OPENAI_API_KEY, REDIS_URL
Uso:
  python ingestar_locales_multi.py
"""

import os
import re
import uuid
import redis
from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_redis import RedisVectorStore
from redis.commands.search.field import TagField, TextField, NumericField, VectorField
from redis.commands.search.index_definition import IndexDefinition, IndexType
import unicodedata

from utils_ingest import extract_text, iter_files_in_folder

# ---------------- Configuración ----------------
load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
RAW_ROOT = "raw_files/"
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "1000"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "0"))
INDEX_NAME = os.getenv("REDIS_INDEX_NAME", "docs_idx")

CATEGORIES = [
    "Todo",
    "Movilidad",
    "Servicios Privados",
    "Salud",
    "Tramites",
    "Anuncios y Noticias",
    "Recreacion y Cultura",
    "Servicios Publicos",
    "Comercio",
]

# ---------------- Utilidades ----------------

FIELD_TIPO_RE = re.compile(r"^\s*Tipo\s*:\s*(.+)$", re.IGNORECASE)

def slugify(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode("ascii")
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    return s

def parse_types_from_text(txt: str):
    """Extrae la lista de tipos desde la línea 'Tipo: ...' del .txt"""
    tipos = []
    for line in txt.splitlines():
        m = FIELD_TIPO_RE.match(line.strip())
        if m:
            raw = m.group(1)
            partes = re.split(r"[,|]", raw)
            tipos = [p.strip().lower() for p in partes if p.strip()]
            break
    return tipos

def normalize_cat(name: str) -> str:
    """Devuelve el nombre de la categoría si es válida, o 'Servicios Privados' como fallback."""
    if name in CATEGORIES:
        return name
    # Acepta variantes comunes sin tilde o mayúsculas
    mapping = {c.lower(): c for c in CATEGORIES}
    return mapping.get((name or "").lower(), "Servicios Privados")

def infer_categories(category_primary: str, tipos_list):
    """
    Aplica reglas:
      - finance o bank  => Servicios Privados y Tramites
      - car_rental      => Servicios Privados y Movilidad
      - restaurant      => Comercio y Servicios Privados
      - gym             => Servicios Privados
      - night_club      => Única categoría: Recreacion y Cultura (override)
    category_primary se toma del nombre de la carpeta.
    """
    cat_primary = normalize_cat(category_primary)
    cats = set()
    if cat_primary != "Todo":
        cats.add(cat_primary)

    tset = set(tipos_list)

    # Regla override: night_club => UNICA 'Recreacion y Cultura'
    if "night_club" in tset:
        return "Recreacion y Cultura", ["Recreacion y Cultura"]

    # Reglas aditivas
    if "finance" in tset or "bank" in tset:
        cats.update(["Servicios Privados", "Tramites"])
    if "car_rental" in tset:
        cats.update(["Servicios Privados", "Movilidad"])
    if "restaurant" in tset:
        cats.update(["Comercio", "Servicios Privados"])
    if "gym" in tset:
        cats.update(["Servicios Privados"])

    # Si ninguna regla aportó y no hay primaria válida, asignar Servicios Privados por defecto
    if not cats:
        cats.add("Servicios Privados")

    # Mantener la primaria original salvo que night_club haya hecho override arriba.
    cat_primary_out = cat_primary if cat_primary in cats or cat_primary == "Todo" else next(iter(cats))

    # Orden estable por estética
    cats_sorted = sorted(cats, key=lambda c: CATEGORIES.index(c))
    return cat_primary_out, cats_sorted

def ensure_index(redis_url: str, index_name: str, dim: int = 1536):
    r = redis.Redis.from_url(redis_url)
    try:
        info = r.ft(index_name).info()  # Si existe, no hacemos nada
        return
    except Exception:
        pass

    prefix = f"{index_name}:"
    schema = [
        TextField("content"),
        TagField("categories"),           # <- imprescindible para @categories:{...}
        TextField("source"),
        TextField("category_primary"),
        TextField("types"),
        VectorField(
            "content_vector",
            "HNSW",
            {
                "TYPE": "FLOAT32",
                "DIM": dim,
                "DISTANCE_METRIC": "COSINE",
                "M": 16,
                "EF_CONSTRUCTION": 200,
            },
        ),
    ]

    r.ft(index_name).create_index(
        fields=schema,
        definition=IndexDefinition(prefix=[prefix], index_type=IndexType.HASH),
    )

# ---------------- Ingesta ----------------

def ingest_folder_as_collection(folder_name: str, folder_path: str, embeddings, store):
    print(f"\n==> Procesando carpeta: {folder_name}")
    splitter = RecursiveCharacterTextSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)

    docs_texts, metadatas = [], []

    for fp in iter_files_in_folder(folder_path):
        text = extract_text(fp)
        if not text:
            continue

        tipos_list = parse_types_from_text(text)
        category_primary, categories = infer_categories(folder_name, tipos_list)

        chunks = splitter.split_text(text)
        for i, ch in enumerate(chunks):
            cats = categories or []
            cats_slugs = [slugify(c) for c in cats if c and c.strip()]
            cats_tag = ",".join(cats_slugs)  # <-- formato TAG multi-valor
            metadatas.append({
                "source": fp,
                "category_primary": category_primary,
                "categories": cats_tag,          # <--- GUARDA COMO STRING COMAS
                "types": tipos_list,              # <- tipos detectados del .txt
                "chunk": i,
                "doc_id": str(uuid.uuid4()),
            })
            docs_texts.append(ch)

    if not docs_texts:
        print(f"[{folder_name}] No se extrajo texto válido.")
        return

    # Subir a Redis
    store.add_texts(texts=docs_texts, metadatas=metadatas)
    print(f"[{folder_name}] Subidos {len(docs_texts)} chunks. (con categorías: primaria + múltiples)")


def main():
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small", openai_api_key=OPENAI_API_KEY)

    # Asegura el índice:
    ensure_index(REDIS_URL, INDEX_NAME, dim=1536)

    # Ahora crea el store SIN index_schema:
    store = RedisVectorStore(
        embeddings=embeddings,
        index_name=INDEX_NAME,
        redis_url=REDIS_URL,
        content_key="content",          # debe coincidir con tu API
        vector_key="content_vector",    # debe coincidir con tu API
    )

    for name in sorted(os.listdir(RAW_ROOT)):
        folder_path = os.path.join(RAW_ROOT, name)
        if os.path.isdir(folder_path):
            ingest_folder_as_collection(name, folder_path, embeddings, store)

    # Snapshot Redis (si aplica)
    try:
        r = redis.Redis.from_url(REDIS_URL, decode_responses=True)
        r.bgsave()
        print("Guardado automático iniciado en background (BGSAVE).")
    except Exception as e:
        print(f"No se pudo ejecutar BGSAVE: {e}")


if __name__ == "__main__":
    main()
