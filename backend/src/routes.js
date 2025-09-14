// src/routes.js
import { Router } from 'express';
import { askChatGPT } from './openIA_api.js';

const router = Router();

router.post('/chat', async (req, res) => {
  try {
    const userMsg = req.body?.message ?? '';
    const system = { role: 'system', content: 'Eres un asistente util, claro y breve. Responde en el idioma que te estan preguntando.' };
    const user = { role: 'user', content: userMsg };

    const reply = await askChatGPT([system, user]);
    res.json({ reply });
  } catch (err) {
    console.error('POST /chat error:', err);
    res.status(500).json({ error: 'No se pudo obtener respuesta del modelo.' });
  }
});

export default router;