# Etapa 1: Build
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Etapa 2: Nginx para servir los estáticos
FROM nginx:alpine

# Copiar build de vite (dist/) a nginx html
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 3005

CMD ["nginx", "-g", "daemon off;"]
