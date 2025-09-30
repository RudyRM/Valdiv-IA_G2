## Resumen

Esta historia de usuario implementa la funcionalidad de **envío de mensajes de texto al asistente**. Permite que los usuarios web escriban consultas de texto y reciban respuestas personalizadas **enriquecidas con contexto** mediante un **servicio RAG** (búsqueda semántica en Redis + generación con IA).

Se asegura la comunicación correcta entre frontend y backend, la integración con la IA (OpenAI).

- **Frontend**: React + Vite  
- **Backend**: Node.js + Express  
- **IA**: OpenAI API (generación)

### Criterios de aceptación
- El sistema recibe y procesa mensajes de **≥ 240 caracteres** (dentro de límites razonables definidos por la app).
- El **mensaje del usuario** se almacena en el **historial del chat**.
- El asistente **genera y muestra** una respuesta adecuada.

---

## Endpoints

|Método	 |Endpoint	   |Descripción                                    |Request Body	         |Response
| POST   | `/api/chat` | Enviar mensaje de usuario al chat (con RAG)   | `{ "message": "texto" }`| `{ "reply": "texto generado", "sources": [{...}, {...}] }`                          
---

## Flujo interno(resumen)

1. **Recibe consulta**: Recibe consulta.
2. **Wrapper consulta**: Envuelve la consulta en un wrapper (especifica el tipo de respuesta).
3. **Generar respuesta**: Envia la consulta final a OpenAI (modelo de chat).
4. **Devolver**: Respuesta al frontend.

---

## Variables de Entorno

Se requieren las siguientes variables para el correcto funcionamiento:

### Backend
**PORT**=Puerto en el que se levanta el servidor backend Express.
**OPENAI_API_KEY**=Clave privada de la API de OpenAI. Necesaria para consumir modelos de chat y embeddings.
**MOCK**=Activa o desactiva el modo de prueba. `true` → responde con mensajes simulados.<br> `false` → usa OpenAI real. 
**TIMEOUT_MS**=Tiempo máximo de espera (en milisegundos) para respuesta desde OpenAI antes de abortar la petición. 

### FRONTEND
**PORT**=Puerto en el que se levanta el servidor backend Express.
**VITE_API_URL**=URL base donde el frontend (Vite + React) llama al backend.
**MAX_CHARS**= Límite máximo de caracteres permitidos en el mensaje de usuario.