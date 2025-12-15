    import { redis } from "../../config/redis.js";
    import { ingestUserInfo } from "../context/ingestService.js";

    export async function flujoColaborador(user, sessionId, message, categories) {
        const redisKey = `state:${user.id}:${sessionId}`;
        const state = JSON.parse(await redis.get(redisKey));

        // Seguridad
        if (!state || state.mode !== "agregar") {
            await redis.del(redisKey);
            return { reply: "Estado inválido, reiniciando flujo." };
        }

        if (message.toLowerCase() === "cancelar") {
            await redis.del(redisKey);
            return { reply: "Operación cancelada ❌" };
        }

        switch (state.step) {

            case "nombre": {
                state.data.nombre = message;
                state.step = "direccion";
                await redis.set(redisKey, JSON.stringify(state));
                return {
                    reply: `¡Excelente! 😊 ahora cuéntame, ¿dónde está ubicado tu local? 📌`
                };
            }

            case "direccion": {
                state.data.direccion = message;
                state.step = "horarios";
                await redis.set(redisKey, JSON.stringify(state));
                return {
                    reply: `¡Perfecto! 😊 Ahora dime, ¿cuáles son los horarios en los que atiende tu local? 🕜`
                };
            }

            case "horarios": {
                state.data.horarios = message;
                state.step = "telefono";
                await redis.set(redisKey, JSON.stringify(state));
                return {
                    reply: `Anotado 🧐 ¿Tienes algún número de teléfono de contacto? escríbelo para que te puedan identificar. 📱👇 
                (Si no tienes, puedes enviar un guión "-")`
                };
            }

            case "telefono": {
                state.data.telefono = message;
                state.step = "web";
                await redis.set(redisKey, JSON.stringify(state));
                return {
                    reply: `¡Bien! Ya queda poco... ¿Tienes algún sitio web? (Si no tienes, puedes enviar un guión "-").`
                };
            }

            case "web": {
                state.data.web = message;
                state.step = "extra";
                await redis.set(redisKey, JSON.stringify(state));
                return {
                    reply: `Por último... ¿Hay alguna información extra que desees añadir? 🤔 (Por ejemplo, si son un local vegano, si son pet friendly, etc...).`
                };
            }

            case "extra": {
            state.data.extra = message;
            state.step = "confirmacion";
            await redis.set(redisKey, JSON.stringify(state));
            return {
                reply: `
¿Confirmas que la información está correcta?

Nombre: ${state.data.nombre}
Dirección: ${state.data.direccion}
Horarios: ${state.data.horarios}
Teléfono: ${state.data.telefono}
Web: ${state.data.web}
Información extra: ${state.data.extra}

Responde "sí" para confirmar o "no" para cancelar.
                `
            };
            }

            // -------------------------
            // 4. Confirmación final
            // -------------------------
            case "confirmacion": {
            const normalized = message.toLowerCase();

            if (normalized.includes("sí") || normalized.includes("si")) {
                await ingestUserInfo({
                user,
                content: `
Nombre: ${state.data.nombre}
Dirección: ${state.data.direccion}
Horarios: ${state.data.horarios}
Teléfono: ${state.data.telefono}
Web: ${state.data.web}
Información extra: ${state.data.extra}
`,
                metadata: {
                    categoria: categories?.[0] ?? "local_usuario",
                    fuente: "usuario",
                    formato: "chat",
                    userId: user.id
                }
                });
            if (normalized.includes("no")) {
                await redis.del(redisKey);
                return { reply: "Perfecto, no se guardó la información 👍, cancelando..." };
            }

                await redis.del(redisKey);
                return { reply: "Información agregada correctamente ✅" };
            }

            
            await redis.del(redisKey);
            return { reply: "Operación cancelada." };
            }

            default:
            await redis.del(redisKey);
            return { reply: "Flujo desconocido. Reiniciando." };
        }
    }


