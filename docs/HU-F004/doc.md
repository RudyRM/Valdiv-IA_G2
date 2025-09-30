## Resumen
Esta historia de usuario implementa la funcionalidad de **ingresar texto para dar a conocer una consulta**.
Permite que los usuarios web escriban un mensaje en un campo de entrada y lo envíen al sistema.

- **Frontend**: React + Vite utilizando la librería ChakraUI
- **Backend**: Node.js + Express

---

## Criterios de aceptación
- Existe un campo de entrada de texto accesible en la interfaz. 
- El sistema envía la consulta al presionar **Enter** o el botón de enviar. 
- El mensaje enviado se visualiza en el historial de chat.

---

## Flujo interno

1. El usuario escribe texto en el campo de entrada. 
2. El usuario presiona **Enter** o clickea el botón **Enviar**. 
3. Se limpia el campo de entrada (`setInput("")`) y se agrega el mensaje del usuario al estado `messages`.
4. La respuesta se agrega al historial local y se muestra al usuario en la interfaz.

---
