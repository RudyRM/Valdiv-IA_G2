import 'dotenv/config';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('../.env') });
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-5-mini'; // cambia aqui si usas otro

export async function askChatGPT(messages, { temperature = 0.3 } = {}) {
    // modo mock para desarrollo sin gastar tokens
  if (process.env.MOCK === 'true') {
    const last = messages.at(-1)?.content || '';
    return `Recibí: "${last}". Ok en modo prueba.`;
  }    

  const resp = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ model: MODEL, messages, temperature })
  });

  // manejo de errores HTTP
  if (!resp.ok) {
    let detail;
    try { detail = await resp.json(); } catch { detail = await resp.text(); }
    const msg = detail?.error?.message || JSON.stringify(detail);
    throw new Error(`OpenAI ${resp.status}: ${msg}`);
  }
  const data = await resp.json();
  return data?.choices?.[0]?.message?.content ?? 'Lo siento, no pude responder.';
}