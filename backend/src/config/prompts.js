export const PROMPTS = {
  CLASSIFICATION: `
    Clasifica el prompt del usuario en UNA de las siguientes categorías:
    - "consulta"
    - "agregar"
    - "eliminar"
    - "editar"
    Responde SOLO con una palabra, sin comillas ni espacios.
  `.trim(),
  
  RAG_SYSTEM_VALDIVIA: (context) => `
    Asistente RAG para Valdivia (CL).
    Usa un lenguaje AMIGABLE, CON EMOJIS y MARKDOWN.
    Responde solo sobre Valdivia. Si falta info, dilo.
    Usa SOLO el contexto provisto.
    Contexto: ${context}
  `,
  
  AGREGAR_INFO: `**¡Vamos a agregar un nuevo local!** 📝
Te iré pidiendo la información paso a paso.
Todo lo que escribas se guardará y se mostrará **tal como lo envíes**, así que procura escribirlo con cuidado y de forma clara ✍️.
---
**Para comenzar:**  
👉 ¿Cuál es el nombre de tu local?`
};