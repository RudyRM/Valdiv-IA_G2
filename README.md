# Proyecto Full Stack 🚀

Este proyecto consta de **tres componentes principales**:  
1. **Frontend** (`frontend/client`) - Construido con Vite + React.  
2. **Backend** (`backend`) - Implementado en Node.js.  
3. **Bases de Datos** (`databases`) - Orquestadas mediante Docker Compose.  

---

## 📦 Prerrequisitos

Asegúrate de tener instalados los siguientes recursos en tu máquina:  

- [Node.js](https://nodejs.org/) v16+  
- [npm](https://www.npmjs.com/) v8+  
- [Docker](https://www.docker.com/) y [Docker Compose](https://docs.docker.com/compose/)  

---

## ⚙️ Instalación y ejecución

### 1. Frontend
```bash
cd frontend/client
npm install
npm run dev
Por defecto corre en: http://localhost:5173/
```

2. Backend
```bash
Copy code
cd backend
npm install
npm run start
```
Por defecto corre en: http://localhost:3000/

3. Base de Datos
```bash
Copy code
cd databases
docker-compose up -d --build
Esto levantará los contenedores de las bases de datos necesarios para el proyecto.
```

🛠️ Flujo de Desarrollo
- Levantar la base de datos con Docker.

- Iniciar el backend.

- Ejecutar el frontend.

📂 Estructura del Proyecto
bash
.
├── frontend/
│   └── client/        # Vite + React (interfaz de usuario)
├── backend/           # Node.js (API REST/servicios)
└── databases/         # Docker Compose (bases de datos)