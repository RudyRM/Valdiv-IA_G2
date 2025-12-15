import { detectCrud, classifyIntent } from "../services/ollamaClassifier.js";
import { askChatGPT } from '../openIA_api.js';
import { fetchContext } from '../utils/context/contextService.js';
import { flujoColaborador } from '../utils/index/chatFlow.js';
import { redis } from '../config/redis.js';
import { PROMPTS } from '../config/prompts.js';

export class ChatService {

  async handleWebChat(user, sessionId, message, categories) {
    const redisKey = `state:${user.id}:${sessionId}`;

    // 1. Estado del flujo
    const stateRaw = await redis.get(redisKey);
    if (stateRaw) {
      const messageclean = message.trim();
      return await flujoColaborador(user, sessionId, messageclean, categories);
    }

    // 2. Paso intermedio: análisis CRUD vía OLLAMA
    const isCrud = await detectCrud(message);
    if (isCrud) {
      return { 
        reply: "Detecté que deseas operar con datos del colaborador. ¿Deseas agregar, editar o eliminar?" 
      };
    }
    console.log(isCrud);

    // 3. Clasificación de intención vía OLLAMA
    const classification = await classifyIntent(message);
    console.log(classification);

    // 4. Router clásico
    switch (classification) {

      case "consulta":
        return await this._handleRAGQuery(message, categories);

      case "agregar":
        await redis.set(redisKey, JSON.stringify({
        mode: "agregar",
        step: "nombre",
        data: {}
        }));
        return { reply: PROMPTS.AGREGAR_INFO };
        
      case "editar":
      case "eliminar":
        return { reply: `Solicitud para ${classification} información recibida.` };

      default:
        return { reply: "No pude entender tu solicitud, intenta nuevamente." };
    }
  }

  async handleWhatsappChat(message) {
    return await this._handleRAGQuery(message, ["Todo"], true);
  }

  async _handleRAGQuery(message, categories, isWsp = false) {
    const ctx = await fetchContext(message, {
      categories,
      k_per_index: 5,
      max_total: 10,
      per_doc_limit: 1200,
      max_chars: 6000,
    });

    if (!ctx?.context?.trim()) {
      return { 
        reply: "No encontré información suficiente. ¿Puedes ser más específico?",
        sources: []
      };
    }

    const systemPrompt = PROMPTS.RAG_SYSTEM_VALDIVIA(ctx.context);
    const reply = await askChatGPT([
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ]);

    return { reply, sources: isWsp ? ctx.chunks : ctx.indexes_used };
  }
}
