from fastapi import FastAPI, Request
from pydantic import BaseModel
from langchain_openai import OpenAIEmbeddings
from langchain_redis import RedisVectorStore
from redis import Redis
import os

from dotenv import load_dotenv
load_dotenv()

app = FastAPI()

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
API_KEY = os.getenv("OPENAI_API_KEY")

emb = OpenAIEmbeddings(api_key=API_KEY)
r = Redis.from_url(REDIS_URL)

class ContextRequest(BaseModel):
    query: str
    k_per_index: int = 5
    max_total: int = 10

@app.post("/context")
async def get_context(req: ContextRequest):
    indexes = [n.decode() for n in r.execute_command("FT._LIST")]
    results = []

    for idx in indexes:
        vs = RedisVectorStore.from_existing_index(
            embedding=emb,
            index_name=idx,
            redis_url=REDIS_URL
        )
        hits = vs.similarity_search_with_score(req.query, k=req.k_per_index)
        for doc, score in hits:
            results.append({
                "index": idx,
                "score": score,
                "text": doc.page_content,
                "metadata": doc.metadata
            })

    results.sort(key=lambda x: x["score"])
    return results[:req.max_total]
