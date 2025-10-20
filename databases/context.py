from langchain_openai import OpenAIEmbeddings
from langchain_redis import RedisVectorStore
from redis import Redis
from dotenv import load_dotenv
import os

load_dotenv()

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
API_KEY = os.getenv("OPENAI_API_KEY")

print(API_KEY)
emb = OpenAIEmbeddings(api_key=API_KEY)

r = Redis.from_url(REDIS_URL)
indexes = [n.decode() for n in r.execute_command("FT._LIST")]

results = []
query = "horarios de comercio en Valdivia"

for idx in indexes:
    vs = RedisVectorStore.from_existing_index(
        embedding=emb,
        index_name=idx,
        redis_url=REDIS_URL
    )
    hits = vs.similarity_search_with_score(query, k=5)
    for doc, score in hits:
        results.append({
            "index": idx,
            "score": score,
            "text": doc.page_content,
            "metadata": doc.metadata
        })

# Ordena globalmente por similitud
results.sort(key=lambda x: x["score"])
for r in results[:10]:
    print(r["text"][:200], "...")