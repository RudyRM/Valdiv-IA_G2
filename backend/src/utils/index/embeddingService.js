// backend/src/embeddingService.js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Genera embedding en formato Float32Array
 */
export async function generateEmbedding(text) {
  if (!text || typeof text !== "string") {
    throw new Error("Texto inválido para generar embedding");
  }

  try {
    const response = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: text
    });

    const raw = response.data[0].embedding;
    return new Float32Array(raw);

  } catch (err) {
    console.error("❌ Error generando embedding:", err);
    throw new Error("No se pudo generar embedding");
  }
}
