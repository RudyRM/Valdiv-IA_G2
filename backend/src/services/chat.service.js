import { detectCrud, classifyIntent } from "../services/ollamaClassifier.js";
import { askChatGPT } from '../openIA_api.js';
import { fetchContext } from '../utils/context/contextService.js';
import { flujoColaborador } from '../utils/index/chatFlow.js';
import { redis } from '../config/redis.js';
import { PROMPTS } from '../config/prompts.js';

export class ChatService {

  async handleWebChat(user, sessionId, message, categories) {
    const redisKey = `state:${user.user_id}:${sessionId}`;

    console.log("Sesion id", sessionId, "user: ", user);
    
    // Si hay flujo activo (agregar, editar), lo maneja flujoColaborador
    const stateRaw = await redis.get(redisKey);
    if (stateRaw) {
      const messageclean = message.trim();
      return await flujoColaborador(user, sessionId, messageclean, categories);
    }

    const classification = await classifyIntent(message);
    console.log("Mensaje del usuario:", message);
    console.log("Intención clasificada:", classification);

    // Router clásico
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
        // 1. Obtener todas las llaves de usuarios

        console.log("User actual:", user);
        console.log("User ID:", user.id);

        const keys = await redis.keys("info:user:*");
        const userLocales = [];

        console.log(`Buscando locales para user_id: ${user.user_id} en ${keys.length} registros...`);

        for (const key of keys) {
            const data = await redis.hgetall(key);
            
            // --- CORRECCIÓN 1: Convertir ambos a String para comparar ---
            const redisId = String(data.user_id).trim();
            const userId = String(user.user_id).trim();

            if (redisId === userId) {
                // --- CORRECCIÓN 2: Extracción segura del nombre ---
                // Intenta buscar "Nombre: ...", si falla, usa los primeros 30 caracteres
                const match = data.content.match(/Nombre:\s*(.*)/i); 
                let nombre = match ? match[1] : null;
                
                if (!nombre) {
                    nombre = `(Sin nombre) ${data.content.substring(0, 30)}...`;
                }

                // Guardamos el nombre para mostrarlo
                userLocales.push(nombre);
            }
        }

        // 2. Preparar mensaje de lista
        let replyMessage;
        if (userLocales.length === 0) {
            // Nota: Aquí no borramos el estado porque realmente no hemos entrado en un modo todavía,
            // simplemente informamos.
            replyMessage = "No tienes locales registrados todavía con este usuario.";
        } else {
            replyMessage = `Perfecto, vamos a editar información. Aquí está la lista de tus locales registrados:\n\n`;
            userLocales.forEach((local, idx) => {
                replyMessage += `${idx + 1}. ${local}\n`;
            });
            replyMessage += `\nPor favor indícame el nombre del local que deseas editar.`;

            // 3. Guardar estado de edición SOLO si hay locales
            await redis.set(redisKey, JSON.stringify({
                mode: "editar",
                step: "seleccionar_local",
                data: {}
            }));
        }

        return { reply: replyMessage };
    }
  }

  async handleWhatsappChat(message) {
    return await this._handleRAGQuery(message, ["Todo"], true);
  }

  async _handleRAGQuery(message, categories, isWsp = false) {
    
    // --- CORRECCIÓN 3: Asegurar que buscamos en los datos del usuario ---
    // Clonamos el array o creamos uno nuevo para no mutar el original
    const searchCategories = Array.isArray(categories) ? [...categories] : [];
    
    // Si no está incluido "local_usuario", lo agregamos para que el bot encuentre lo nuevo
    if (!searchCategories.includes("local_usuario")) {
        searchCategories.push("local_usuario");
    }

    const ctx = await fetchContext(message, {
      categories: searchCategories, // Usamos la lista corregida
      k_per_index: 5,
      max_total: 10,
      per_doc_limit: 1200,
      max_chars: 6000,
    });

    if (!ctx?.context?.trim()) {
      return { 
        reply: "No encontré información suficiente sobre eso en Valdivia. ¿Puedes ser más específico?",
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