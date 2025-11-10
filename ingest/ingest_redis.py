import os
import re
import uuid
import redis
from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_redis import RedisVectorStore

from utils_ingest import extract_text, iter_files_in_folder

# Configuración
load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
RAW_ROOT = "raw_files/"
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200


def ingest_folder_as_collection(folder_name: str, folder_path: str, embeddings, store):
    print(f"\n==> Procesando carpeta: {folder_name}")
    splitter = RecursiveCharacterTextSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)

    docs_texts, metadatas = [], []

    for fp in iter_files_in_folder(folder_path):
        text = extract_text(fp)
        if not text:
            continue
        chunks = splitter.split_text(text)
        for i, ch in enumerate(chunks):
            docs_texts.append(ch)
            metadatas.append({
                "source": fp,
                "category": folder_name,
                "chunk": i,
                "doc_id": str(uuid.uuid4()),
            })

    if not docs_texts:
        print(f"[{folder_name}] No se extrajo texto válido.")
        return

    store.add_texts(texts=docs_texts, metadatas=metadatas)
    print(f"[{folder_name}] Subidos {len(docs_texts)} chunks.")


def main():
    embeddings = OpenAIEmbeddings(openai_api_key=OPENAI_API_KEY)
    store = RedisVectorStore(
        embedding=embeddings,
        index_name="docs_idx",
        redis_url=REDIS_URL,
    )

    for name in sorted(os.listdir(RAW_ROOT)):
        folder_path = os.path.join(RAW_ROOT, name)
        if os.path.isdir(folder_path):
            ingest_folder_as_collection(name, folder_path, embeddings, store)

    try:
        r = redis.Redis.from_url(REDIS_URL, decode_responses=True)
        r.bgsave()
        print("Guardado automático iniciado en background (BGSAVE).")
    except Exception as e:
        print(f"No se pudo ejecutar BGSAVE: {e}")


if __name__ == "__main__":
    main()