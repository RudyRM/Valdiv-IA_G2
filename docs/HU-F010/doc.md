## Resumen

Esta historia de usuario implementa la base de datos de locales y eventos. Permitiendo mostrar, subir o modificar los elementos dentro de la base de datos, ya sea usando el programa de python o usando la API creada. Se usó como base mongoDB.

- Backend: Python3 + pymongo + requests + FastAPI
- Base de datos: mongoDB

## Endpoints

|Método	|Endpoint	|Descripción	|Request Body	|Response|
|--------|-----------|---------------|---------------|----------|
|GET    |/          |Muestra un mensaje de bienvenida| |{message}|
|GET|/mostrar|Envia todos los elementos de la base de datos||{locales,eventos}|
|GET|/mostrar/locales|Envia todos los locales||{locales}|
|GET|/mostrar/locales/{nombre_local}|Envia todas las instancias de local con el mismo nombre ingresado||{locales}|
|GET|/mostrar/eventos|Envia todos los eventos||{eventos}|
|GET|/mostrar/eventos/{nombre_evento}|Envia todos las instancias de evento con el mismo nombre ingresado||{eventos}
|POST|/subir/locales|Sube un local|{local}|{estado}|
|POST|/subir/eventos|Sube un evento|{evento}|{estado}|
|POST|/eliminar|Elimina todos los datos||{estado}|
|POST|/eliminar/locales|Elimina todos los locales||{estado}|
|POST|/eliminar/locales/{nombre_local}|Elimina todas las instancias de local que tengan el mismo nombre||{estado}|
|POST|/eliminar/eventos|Elimina todos los eventos||{estado}|
|POST|/eliminar/eventos/{nombre_evento}|Elimina todas las instancias de eventos que compartan el mismo nombre||{estado}|
|POST|/modificar/locales/{nombre_evento}|Modificar local|{local}|{estado}|
|POST|/modificar/eventos/{nombre_evento}|Modificar evento|{evento}|{estado}|



## Variables de Entorno

Se requieren las siguientes variables para el correcto funcionamiento:

### Backend
MONGO_LE_URI=<"URI de la base de datos en mongo">
