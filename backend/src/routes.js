// src/routes.js
import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';

const router = Router();

router.post('/chat', async (req, res, next) => {
  try {
    const userMsg = req.body?.message ?? '';
    const system = { role: 'system', content: `Asistente RAG para Valdivia (CL). Responde solo sobre Valdivia/entorno. 
                                            No generes código ni temas ajenos. Siempre en el idioma del usuario.
                                            Si fuentes otra lengua, traduce fiel. No inventes; si falta info, dilo.
                                            Mantén nombres propios, códigos y unidades.`};
    const user = { role: 'user', content: userMsg };

    const reply = await askChatGPT([system, user]);
    res.json({ reply });
  } catch (err) {
    next(err); // 👉 deja que el middleware responda con {status, code, error}
  }
});

export default router;