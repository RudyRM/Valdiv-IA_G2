import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';
import { fetchContext } from './services/contextService.js';

const router = Router();

router.post('/chat', async (req, res, next) => {
  try {
    const userMsg = req.body?.message ?? '';

    const ctx = await fetchContext(userMsg);

    if (!ctx?.context?.trim()) {
      return res.json({
        reply: "No encontré información suficiente en la base para responder con confianza. ¿Puedes ser más específico o cargar nuevas fuentes?",
        sources: ctx?.indexes_used || []
      });
    }

    const system = {
      role: 'system',
      content:
    `Asistente RAG para Valdivia (CL).
    Responde solo sobre Valdivia/entorno. No inventes; si falta info, dilo.
    Usa SOLO el contexto provisto. Mantén nombres propios, códigos y unidades.

    Contexto:
    ${ctx.context}`
    };

    const user = { role: 'user', content: userMsg };
    const reply = await askChatGPT([system, user]);

    res.json({ reply, sources: ctx.chunks });
  } catch (err) {
    next(err);
  }
});

export default router;
