import redis
from dotenv import load_dotenv
import os

# Cargar variables del entorno (.env)
load_dotenv()
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

# Conexión a Redis (con decodificación de texto)
r = redis.Redis.from_url(REDIS_URL, decode_responses=True)

# Nombre del índice a actualizar
index_name = "comercio_servicios"

# Buscar todas las claves que correspondan al índice
keys = list(r.scan_iter(f"{index_name}:*"))
print(f"Encontradas {len(keys)} claves en el índice '{index_name}'")

for k in keys:
    text = r.hget(k, "text")
    if text:
        r.hset(k, mapping={"content": text})
        print(f"✅ Añadido campo 'content' a {k}")
    else:
        print(f"⚠️  {k} no tiene campo 'text' — se omite")
