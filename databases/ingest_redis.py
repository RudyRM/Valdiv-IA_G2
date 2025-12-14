import os
import re
import uuid
from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_redis import RedisVectorStore

from utils_ingest import extract_text, iter_files_in_folder, move_file

# Config
load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
REDIS_URL      = os.getenv("REDIS_URL", "redis://localhost:6379/0")
RAW_ROOT       = "raw_files/"
CHUNK_SIZE     = 1000
CHUNK_OVERLAP  = 200
PROCESSED_FOLDER = "processed_files/"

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
        new_path = move_file(fp, os.path.join(PROCESSED_FOLDER, folder_name))
        print(f"Archivo procesado y movido a {new_path}")

    if not docs_texts:
        print(f"[{folder_name}] No se extrajo texto válido.")
        return

    print(f"[{folder_name}] Subiendo {len(docs_texts)} chunks...")
    RedisVectorStore.from_texts(
        texts=docs_texts,
        metadatas=metadatas,
        embedding=embeddings,
        index_name=folder_name,
        redis_url=REDIS_URL,
    )
    print(f"[{folder_name}] OK.")

def main():
    embeddings = OpenAIEmbeddings(openai_api_key=OPENAI_API_KEY)
    for name in sorted(os.listdir(RAW_ROOT)):
        folder_path = os.path.join(RAW_ROOT, name)
        if os.path.isdir(folder_path):
            index_name = re.sub(r"[^a-zA-Z0-9:_-]", "_", name)
            ingest_folder_as_collection(index_name, folder_path, embeddings)

if __name__ == "__main__":
    main()