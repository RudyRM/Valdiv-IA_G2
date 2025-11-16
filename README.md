# 🧠 Proyecto: Valdiv-IA

**Descripción:**  
Valdiv-IA es un chatbot diseñado para la ciudad de **Valdivia, Chile**, que permite encontrar lugares, servicios y puntos de interés mediante lenguaje natural.  
El sistema está compuesto por un **frontend (cliente web)** y un **backend (API REST)**, integrados para ofrecer una experiencia fluida y responsiva.  

---

## ⚙️ Requisitos previos

Antes de comenzar, asegúrate de tener instalados los siguientes componentes:

| Herramienta | Versión recomendada | Comando para verificar | Descripción |
|--------------|--------------------|-------------------------|--------------|
| **Node.js** | >= 18.x (LTS) | `node -v` | Entorno de ejecución JavaScript requerido por backend y herramientas del frontend. |
| **npm** | >= 9.x | `npm -v` | Gestor de paquetes de Node.js usado para instalar dependencias y ejecutar scripts. |
| **Git** | >= 2.x | `git --version` | Sistema de control de versiones necesario para clonar y administrar el repositorio. |
| **Docker** *(opcional)* | Latest | `docker --version` | Permite crear contenedores aislados para ejecutar backend y frontend. |
| **Docker Compose** *(opcional)* | Latest | `docker compose version` | Orquestador de contenedores que facilita la ejecución simultánea del backend y frontend. |


---

## 🧩 Clonación del repositorio

```bash
git clone https://github.com/Valdiv-IA-UACH/Valdiv-IA
cd Valdiv-IA
```

---

## 🖥️ Frontend (Cliente)

El frontend está construido con **Vite + React + TypeScript**.

### 1. Ingresar al directorio del cliente
```bash
cd frontend/client
```

### 2. Configurar variables de entorno
Renombra el archivo de ejemplo:
```bash
mv .env.example .env
```

### 3. Instalar dependencias
```bash
npm install
```

### 4. Iniciar el entorno de desarrollo
```bash
npm run dev
```

El servidor se levantará en:
```
http://localhost:5173/
```

Para exponerlo en red local:
```bash
npm run dev -- --host
```

---

## ⚙️ Backend (Servidor)

El backend es un **API REST** desarrollado en **Node.js + Express**, con configuración de entorno mediante `.env`.

### 1. Volver al directorio raíz
```bash
cd ../..
```

### 2. Entrar al backend
```bash
cd backend
```

### 3. Configurar variables de entorno
```bash
mv .env.example .env
```

> ⚠️ Edita el archivo `.env` si tienes un token para utilizar la api de chatgpt.

### 4. Instalar dependencias
```bash
npm install
```

### 5. Ejecutar el servidor
```bash
npm run start
```

El backend quedará disponible en:
```
http://localhost:4005
```

---

## 🐳 Ejecución con Docker

Para levantar el entorno completo con contenedores:

### 1. Desde la raíz del proyecto:
```bash
cd Valdiv-IA
```

### 2. Construir y ejecutar los servicios:
```bash
docker compose up -d
```

Esto iniciará:
- **valdiv-ia-frontend** → puerto 3005  
- **valdiv-ia-backend** → puerto 4005  
- **valdiv-ia-redis** → puerto 6379  
- **valdiv-ia-mongo** → puerto 27017  
- **valdiv-ia-postgres** → puerto 5432  
- **valdiv-ia-context-server-1** → puerto 8001

### 3. Iniciar whatsapp:

```bash
cd Valdiv-IA/whatsapp/
docker compose up -d
```

Esto iniciará:
- **valdiv-ia-whatsapp-bot**

Ahora deberá escanear el qr que aparecerá en su terminal con la aplicación de whatsapp para servir de chatbot con su número telefónico.

```bash
docker logs valdiv-ia-whatsapp-bot
```

Verifica los contenedores en ejecución:
```bash
docker ps
```

Para detenerlos:
```bash
docker compose down -v
```
