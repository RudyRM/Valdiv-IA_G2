# backend/Dockerfile
FROM node:20-bullseye

# SO deps: ffmpeg + python + libsndfile para soundfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg python3 python3-pip libsndfile1 ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependencias Node
COPY package*.json ./
RUN npm ci --omit=dev

# Código
COPY . .

# (Opcional pero recomendado) deps Python si tu transcriptor real las usa
# Si por ahora quieres solo probar el "dummy", puedes omitir esto.
RUN python3 -m pip install --no-cache-dir --upgrade pip \
 && python3 -m pip install --no-cache-dir faster-whisper==1.* soundfile numpy

# Asegurar carpeta tmp para uploads
RUN mkdir -p /tmp/uploads && chmod -R 777 /tmp/uploads

# Rutas útiles para tu código
ENV FFMPEG_BIN=/usr/bin/ffmpeg \
    PYTHON_BIN=python3

EXPOSE 4005
CMD ["npm", "run", "start"]
