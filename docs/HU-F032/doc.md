## Resumen

Esta historia de usuario implementa la funcionalidad de Login para la aplicación. Permite que los usuarios registrados puedan autenticarse usando su correo electrónico y contraseña. Se asegura de la validación del frontend, la comunicación segura con el backend, y la persistencia de sesión mediante JWT.

- Frontend: React + Vite
- Backend: Node.js + Express
- Base de datos: PostgreSQL
- Autenticación: JWT (JSON Web Tokens)

## Endpoints
Método	Endpoint	Descripción	Request Body	Response
POST	/api/login	Autenticar usuario	{ email, password }	{ token } o { error }

## Variables de Entorno

Se requieren las siguientes variables para el correcto funcionamiento:

### Backend
PORT=5000
DB_URI=<cadena_de_conexión_a_bd>
JWT_SECRET=<clave_secreta_para_jwt>
NODE_ENV=development