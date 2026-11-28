import { GoogleGenAI, Type } from "@google/genai";
import { esquemaRespuestaIA, type RespuestaIA } from "./validar";
import type { ContextoInsumo } from "./contexto";

export const MODELO = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
/** Si el modelo principal falla (saturado, no disponible), se intenta el siguiente. */
const MODELOS = [...new Set([MODELO, "gemini-3.5-flash-lite", "gemini-3.5-flash"])];

const esquemaGemini = {
  type: Type.OBJECT,
  properties: {
    recomendaciones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          insumo_id: { type: Type.STRING },
          cantidad: { type: Type.NUMBER, description: "Cantidad a comprar en la unidad del insumo (g, ml o unid)" },
          cuando: { type: Type.STRING, enum: ["hoy", "manana", "esta_semana"] },
          urgencia: { type: Type.STRING, enum: ["alta", "media", "baja"] },
          justificacion: { type: Type.STRING, description: "2-3 frases citando los números usados" },
        },
        required: ["insumo_id", "cantidad", "cuando", "urgencia", "justificacion"],
      },
    },
  },
  required: ["recomendaciones"],
};

export function construirPrompt(contexto: ContextoInsumo[], idioma: "es" | "en", hoy = new Date()) {
  const dia = hoy.toLocaleDateString("es-BO", { weekday: "long", timeZone: "America/La_Paz" });
  return `Eres el asistente de compras de "Silpanchería El Valle" (Cochabamba, Bolivia). Hoy es ${dia}.
Recomienda cuánto y cuándo comprar de cada insumo que está bajo su stock mínimo.
Usa SOLO los números de los datos; no inventes precios, proveedores ni ventas.
Considera: el consumo de hoy en hora pico, el consumo histórico, las mermas (pérdidas que también hay que cubrir),
la tendencia del precio (si sube, conviene asegurar algo más ahora; si es perecible, no sobre-comprar) y que el fin de semana suele vender más.
La cantidad debe dejar el stock al menos en el mínimo y no superar 10 veces el mínimo.
Escribe la justificación en ${idioma === "en" ? "inglés" : "español"}, en 2-3 frases, citando los números.

DATOS (JSON, cantidades en la unidad de cada insumo, precios en Bs por unidad):
${JSON.stringify(contexto, null, 2)}`;
}

export async function recomendarConIA(contexto: ContextoInsumo[], idioma: "es" | "en"): Promise<RespuestaIA> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY");
  const ai = new GoogleGenAI({ apiKey });
  let ultimoError: unknown;
  for (const model of MODELOS) {
    try {
      const llamada = ai.models.generateContent({
        model,
        contents: construirPrompt(contexto, idioma),
        config: { responseMimeType: "application/json", responseSchema: esquemaGemini, temperature: 0.2 },
      });
      const tiempo = new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`${model} tardó más de 12 s`)), 12_000));
      const res = await Promise.race([llamada, tiempo]);
      return esquemaRespuestaIA.parse(JSON.parse(res.text ?? ""));
    } catch (e) {
      ultimoError = e;
    }
  }
  throw ultimoError;
}
