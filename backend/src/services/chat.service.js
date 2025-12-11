import { askChatGPT } from '../openIA_api.js';
import { fetchContext } from '../utils/context/contextService.js';
import { flujoColaborador } from '../utils/index/chatFlow.js';
import { redis } from '../config/redis.js'; // Asumiendo que moviste la instancia de redis
import { PROMPTS } from '../config/prompts.js';

export class ChatService {
  
  async handleWebChat(user, sessionId, message, categories) {
    const redisKey = `state:${user.id}:${sessionId}`;
    
    // 1. Verificar estado en Redis (Máquina de estados)
    const stateRaw = await redis.get(redisKey);
    if (stateRaw) {
      return await flujoColaborador(user, sessionId, message, categories);
    }

    // 2. Clasificación de Intención
    const classification = await this._classifyIntent(message);

    // 3. Router de intenciones
    switch (classification) {
      case 'consulta':
        return await this._handleRAGQuery(message, categories);
      case 'agregar':
        await redis.set(redisKey, JSON.stringify({ mode: "agregar", step: "esperando_formulario" }));
        return { reply: PROMPTS.AGREGAR_INFO };
      case 'eliminar':
      case 'editar':
        return { reply: `Solicitud para ${classification} información recibida.` };
      default:
        return { reply: "No pude entender tu solicitud, intenta de nuevo." };
    }
  }

  async handleWhatsappChat(message) {
    // Reutilizamos lógica de RAG pero con configuración específica para WSP
    return await this._handleRAGQuery(message, ["Todo"], true);
  }

  // --- Métodos Privados ---

  async _classifyIntent(message) {
    const response = await askChatGPT([
      { role: "system", content: PROMPTS.CLASSIFICATION },
      { role: "user", content: message }
    ], "gpt-4o-mini");
    return response.trim().toLowerCase();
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
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ]);

    return { reply, sources: isWsp ? ctx.chunks : ctx.indexes_used };
  }
}