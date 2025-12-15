// src/utils/index/chatFlow.js
import { redis } from "../../config/redis.js";
import { flujoAgregarLocal } from "./ingest/localAdd.js";
// import { flujoEditarLocal } from "./localEdit.js"; // futuro flujo de edición
// import { flujoEliminarLocal } from "./localDelete.js"; // futuro flujo de eliminación

/**
 * Flujo principal del chat para colaboradores
 * @param {Object} user - Usuario actual
 * @param {string} sessionId - ID de sesión
 * @param {string} message - Mensaje recibido del usuario
 * @param {Array<string>} categories - Categorías del mensaje
 * @returns {Promise<Object>} - Respuesta para el chat
 */
export async function flujoColaborador(user, sessionId, message, categories) {
    const redisKey = `state:${user.user_id}:${sessionId}`;
    const stateRaw = await redis.get(redisKey);
    const state = stateRaw ? JSON.parse(stateRaw) : null;

    // Si no hay flujo activo
    if (!state) {
        return { reply: "No hay un flujo activo. Por favor inicia uno nuevo." };
    }

    // Cancelar operación
    if (message.toLowerCase() === "cancelar") {
        await redis.del(redisKey);
        return { reply: "Operación cancelada ❌" };
    }

    // Enrutamiento según el flujo activo
    switch (state.mode) {
        case "agregar":
            return await flujoAgregarLocal(user, sessionId, message, categories);

        case "editar":
            // flujoEditarLocal pendiente de implementar
            return { reply: "Flujo de edición aún no implementado 📝" };

        case "eliminar":
            // flujoEliminarLocal pendiente de implementar
            return { reply: "Flujo de eliminación aún no implementado 🗑️" };

        default:
            await redis.del(redisKey);
            return { reply: "Estado desconocido, reiniciando flujo." };
    }
}
