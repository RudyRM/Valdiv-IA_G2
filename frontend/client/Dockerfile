# Etapa única: build + servir
FROM node:20-alpine

WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm ci

# Copiar código y construir
COPY . .
RUN npm run build

# Instalar 'serve' para servir archivos estáticos
RUN npm install -g serve

# Puerto en el que queremos servir
EXPOSE 3005

# Comando de producción
CMD ["serve", "-s", "dist", "-l", "3005", "-n"]

