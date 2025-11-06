FROM python:3.11-slim

WORKDIR /app

# Copiar primero requirements.txt
COPY requirements.txt .

# Instalar dependencias (usa el cache correctamente)
RUN pip install --no-cache-dir -r requirements.txt

# Copiar el resto del código
COPY . .

# Comando por defecto
CMD ["python", "ingest_redis.py"]
