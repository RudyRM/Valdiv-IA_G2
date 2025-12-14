    import { redis } from '../../config/redis.js'; // cliente Redis compartido
    import { v4 as uuidv4 } from 'uuid';
    import { generateEmbedding } from './embeddingService.js'; // tu función de embeddings

    // --- Función para guardar negocio en Redis ---
    async function saveRedisAndIndex(data) {
    if (!data["nombre empresa"]) {
        throw new Error("Falta nombre de empresa para guardar en Redis");
    }

    const nombreLower = data["nombre empresa"].toLowerCase();

    // 1️⃣ Guardamos el negocio en Redis como string JSON
    const timestamp = new Date();
    const businessKey = `business:${nombreLower}`;
    const value = { ...data, created_at: timestamp };
    await redis.set(businessKey, JSON.stringify(value));
    console.log("Negocio guardado en Redis:", businessKey, value);

    // 2️⃣ Creamos un embedding y lo indexamos en docs_idx
    const textForEmbedding = Object.entries(data)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" | ");

    const embedding = await generateEmbedding(textForEmbedding);

    const indexKey = `docs_idx:${uuidv4()}`;
    await redis.set(indexKey, JSON.stringify({
        text: textForEmbedding,
        embedding,
        metadata: value
    }));

    console.log("Negocio indexado en Redis:", indexKey);

    return value;
    }

    // --- Flujo de modificar locales ---
    export async function flujoColaborador(user, sessionId, userMsg, categories = []) {
    const redisKey = `state:${user.id}:${sessionId}`;

    // CANCELACIÓN DEL FLUJO
    if (userMsg.trim().toLowerCase() === "/cancelar") {
        await redis.del(redisKey);
        return { reply: "El flujo de agregar información ha sido cancelado." };
    }

    // Recuperamos estado actual del flujo
    const stateRaw = await redis.get(redisKey);
    const state = stateRaw ? JSON.parse(stateRaw) : null;

    if (!state) {
        return { reply: "No hay flujo activo. Por favor, envía tu solicitud nuevamente." };
    }

    // --- Flujo de agregar ---
    if (state.mode === "agregar") {
        const data = state.data || {};

        switch (state.step) {
        case "esperando_formulario":
            // Parsear los datos del formulario enviado por el usuario
            const lines = userMsg.split("\n").map(l => l.split(":").map(t => t.trim()));
            lines.forEach(([key, value]) => {
            if (key && value) data[key.toLowerCase()] = value;
            });

            // Guardar en Redis y crear embedding
            await saveRedisAndIndex(data);

            // Limpiar estado en Redis
            await redis.del(redisKey);

            return {
            reply: `¡Perfecto! 🎉 El local **${data["nombre empresa"] || "desconocido"}** fue agregado correctamente a la base de datos y ya puede ser consultado.`
            };

        default:
            return { reply: "Paso desconocido del flujo." };
        }
    }

    return { reply: "Flujo no manejado." };
    }
