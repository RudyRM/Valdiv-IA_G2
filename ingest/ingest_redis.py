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


def ingest_folder_as_collection(folder_name: str, folder_path: str, embeddings):
    print(f"\n==> Procesando carpeta: {folder_name}")

    docs_texts, metadatas = [], []
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP
    )

    for fp in iter_files_in_folder(folder_path):
        text = extract_text(fp)
        if not text:
            continue
        chunks = splitter.split_text(text)
        for i, ch in enumerate(chunks):
            docs_texts.append(ch)
            metadatas.append({
                "source": fp,
                "folder": folder_name,
                "chunk": i,
                "doc_id": str(uuid.uuid4()),
            })
        print(f"Archivo procesado: {fp}")

    if not docs_texts:
        print(f"[{folder_name}] No se extrajo texto válido.")
        return

    print(f"[{folder_name}] Subiendo {len(docs_texts)} chunks...")
    store = RedisVectorStore.from_texts(
        texts=docs_texts,
        metadatas=metadatas,
        embedding=embeddings,
        index_name=folder_name,
        redis_url=REDIS_URL,
    )

    r = redis.Redis.from_url(REDIS_URL, decode_responses=True)
    for i, doc in enumerate(docs_texts):
        key = f"{folder_name}:{metadatas[i]['doc_id']}"
        try:
            r.hset(key, mapping={"content": doc})
        except Exception as e:
            print(f"⚠️ Error agregando campo content a {key}: {e}")

    print(f"[{folder_name}] OK.")


def main():
    embeddings = OpenAIEmbeddings(openai_api_key=OPENAI_API_KEY)
    for name in sorted(os.listdir(RAW_ROOT)):
        folder_path = os.path.join(RAW_ROOT, name)
        if os.path.isdir(folder_path):
            index_name = re.sub(r"[^a-zA-Z0-9:_-]", "_", name)
            ingest_folder_as_collection(index_name, folder_path, embeddings)

    try:
        r = redis.Redis.from_url(REDIS_URL, decode_responses=True)
        r.bgsave()
        print("💾 Guardado automático iniciado en background (BGSAVE).")
    except Exception as e:
        print(f"⚠️ No se pudo ejecutar BGSAVE: {e}")


if __name__ == "__main__":
    main()