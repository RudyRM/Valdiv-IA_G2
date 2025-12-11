// src/indexBusiness.js
import Redis from "ioredis";
import { v4 as uuidv4 } from "uuid";
import { generateEmbedding } from "./embeddingService.js";

const redis = new Redis(process.env.REDIS_URL);

/**
 * Indexa un nuevo negocio en el índice docs_idx usando el MISMO formato
 * que el ingestor en Python.
 */
export async function indexBusiness(businessData) {
  const id = uuidv4();
  const redisKey = `docs_idx:${id}`;

  // Construimos contenido similar a los .txt del ingestor
  const content = `
Nombre: ${businessData["nombre empresa"]}
Dirección: ${businessData["direccion"]}
Horario: ${businessData["horario"]}
Teléfono: ${businessData["telefono"]}
Sitio web: ${businessData["sitioweb"]}
Fuente: chatbot
`.trim();

  // Generar embedding compatible
  const embedding = await generateEmbedding(content);

  // Usar mismo esquema que ingestar_locales_multi.py
  await redis.hset(redisKey, {
    content,
    content_vector: Buffer.from(embedding.buffer),
    categories: "comercio",          // Tag requerido
    source: "chatbot",
    category_primary: "Comercio",
    types: "business",
    chunk: 0,
    doc_id: id
  });

  console.log("Negocio indexado correctamente:", redisKey);
  return redisKey;
}
