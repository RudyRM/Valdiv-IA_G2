# 1. Usa una imagen base ligera
FROM node:20-alpine AS build

# 2. Crea el directorio de trabajo
WORKDIR /app

# 3. Copia solo los archivos necesarios para instalar dependencias
COPY package*.json ./

# 4. Instala dependencias de producción
RUN npm ci --omit=dev

# 5. Copia el resto del proyecto
COPY . .

# 6. Exponer el puerto (ajusta si es necesario)
EXPOSE 4005

# 7. Comando para iniciar la aplicación
CMD ["npm", "run", "start"]
