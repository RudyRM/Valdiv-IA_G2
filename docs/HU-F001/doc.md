## Resumen
Esta historia de usuario implementa la funcionalidad de **iniciar un nuevo chat**. Permite que los usuarios web clickeen un botón disponible para comenzar una conversación desde cero que no se mezcle con conversaciones anteriores.Además, se obtienen los datos de la sesión iniciada.

- **Frontend**: React + Vite utilizando la librería ChakraUI
- **Backend**: Node.js + Express 

### Criterios de aceptación
- Hay un botón disponible para iniciar una nueva conversación
- Al iniciar un nuevo chat, la ventana de conversación aparece vacía.
- El historial anterior no se mezcla con el nuevo chat.
- Se crea una sesión (fecha-hora, ip)

## Endpoints

| Método | Endpoint     | Descripción                                                   | Request Body | Response (ejemplo)                          |
|--------|--------------|---------------------------------------------------------------|--------------|---------------------------------------------|
| GET    | `/api/get-ip` | Retorna la dirección IP detectada del cliente que hace la petición. | N/A          | `{ "ip": "::1" }` en local, o `{ "ip": "201.220.xxx.xxx" }` en producción |

## Flujo interno

1. El usuario hace clic en el botón **“Nuevo Chat”**.
2. El frontend ejecuta la función `newChat()`, que limpia el historial local.
3. El frontend obtiene los datos de la sesión del usuario (fecha-hora, IP).
4. El usuario puede comenzar a enviar mensajes, iniciando una conversación totalmente nueva sin mezclar el historial anterior.

