## Resumen

Esta historia de usuario implementa la funcionalidad de **envío de mensajes de texto al asistente**. Permite que los usuarios web escriban consultas de texto y reciban respuestas personalizadas **enriquecidas con contexto** mediante un **servicio RAG** (búsqueda semántica en Redis + generación con IA).

Se asegura la comunicación correcta entre frontend y backend, la integración con la IA (OpenAI) y la **persistencia del historial** en la base de datos. El pipeline aplica: recepción → almacenamiento → recuperación de contexto → generación de respuesta → devolución al usuario.

- **Frontend**: React + Vite  
- **Backend**: Node.js + Express  
- **Servicio de contexto (RAG)**: Módulo interno `Context_service`  
- **Base de datos**: Redis Stack (JSON/Search) para historial y chunks indexados  
- **IA**: OpenAI API (embeddings y generación)

### Criterios de aceptación
- El sistema recibe y procesa mensajes de **≥ 240 caracteres** (dentro de límites razonables definidos por la app).
- El **mensaje del usuario** se almacena en el **historial del chat**.
- El **servicio RAG** realiza:
  - Embedding de la consulta.
  - **Búsqueda semántica** en Redis (k-NN) y retorna *N* fragmentos relevantes.
  - Al encontrar un **contexto**, se utiliza para **condicionar** la respuesta de la IA.
- El asistente **genera y muestra** una respuesta adecuada.

---

## Endpoints

|Método	 |Endpoint	   |Descripción                                    |Request Body	         |Response
| POST   | `/api/chat` | Enviar mensaje de usuario al chat (con RAG)   | `{ "message": "texto" }`| `{ "reply": "texto generado", "sources": [{...}, {...}] }`                          
---

## Flujo interno del Servicio RAG (resumen)

1. **Ingesta de Informacion**: Persistir documentos vectorizados en Redis.
2. **Embed consulta**: Generar embedding del `message`.
3. **Buscar contexto**: k-NN en índice Redis (`RAG_INDEX`) → top **N** chunks.
4. **Construir prompt**: System + instrucciones + **contexto** + mensaje del usuario.
5. **Generar respuesta**: Llamada a OpenAI (modelo de chat).
6. **Devolver**: Respuesta al frontend (opcional `context[]` en modo debug).

---

## Variables de Entorno

Se requieren las siguientes variables para el correcto funcionamiento:

### Backend
**PORT**=Puerto en el que se levanta el servidor backend Express.
**OPENAI_API_KEY**=Clave privada de la API de OpenAI. Necesaria para consumir modelos de chat y embeddings.
**MOCK**=Activa o desactiva el modo de prueba. `true` → responde con mensajes simulados.<br> `false` → usa OpenAI real. 
**VITE_API_URL**=URL base donde el frontend (Vite + React) llama al backend.
**MAX_CHARS**= Límite máximo de caracteres permitidos en el mensaje de usuario.   
**TIMEOUT_MS**=Tiempo máximo de espera (en milisegundos) para respuesta desde OpenAI antes de abortar la petición. 
**REDIS_URL**=Cadena de conexión a la base de datos Redis (host, puerto y DB).
**EMBED_MODEL**=Modelo de OpenAI usado para generar embeddings (vectorización de texto para RAG). 
**ALLOW_ORIGINS**=Lista de orígenes permitidos para CORS.<br> `*` → acepta todos (útil en desarrollo).

### DATABASES
**OPENAI_API_KEY**=Clave privada de la API de OpenAI. Necesaria para consumir modelos de chat y embeddings.
**REDIS_URL**=Cadena de conexión a la base de datos Redis (host, puerto y DB).
**EMBED_MODEL**=Modelo de OpenAI usado para generar embeddings (vectorización de texto para RAG). 

### FRONTEND
**PORT**=Puerto en el que se levanta el servidor backend Express.
**VITE_API_URL**=URL base donde el frontend (Vite + React) llama al backend.
**MAX_CHARS**= Límite máximo de caracteres permitidos en el mensaje de usuario.