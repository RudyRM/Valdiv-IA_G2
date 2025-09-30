## Resumen

Esta historia de usuario implementa la funcionalidad de Historial de Chats. Permite que los usuarios puedan consultar y recuperar conversaciones previas con el chatbot. Se asegura la correcta comunicación frontend-backend, persistencia de los mensajes en la base de datos y recuperación eficiente mediante consultas a MongoDB.

- Frontend: React + Vite
- Backend: Node.js + Express
- Base de datos: MongoDB
- Autenticación: JWT (para proteger endpoints y asociar chats al usuario)

## Endpoints
Método	Endpoint	Descripción	Request Body	Response
GET	/api/chats	Obtener historial de chats	-	[{ message, sender, timestamp }]
POST	/api/chats	Guardar nuevo mensaje del chat	{ message, sender }	{ message, sender, timestamp }

## Variables de Entorno

Se requieren las siguientes variables para el correcto funcionamiento:

### Backend
PORT=5000
MONGO_URI=<cadena_de_conexión_a_mongodb>
JWT_SECRET=<clave_secreta_para_jwt>
NODE_ENV=development