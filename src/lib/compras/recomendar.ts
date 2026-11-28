import { supabaseServidor } from "@/lib/supabase";
import { construirContexto } from "./contexto";
import { recomendarConIA, MODELO } from "./ia";
import { cantidadReglaTradicional } from "./regla";
import { validarItem } from "./validar";

/** Calcula regla tradicional + IA para cada insumo en alerta y las guarda como pendientes de aprobación. */
export async function generarRecomendaciones(idioma: "es" | "en") {
  const db = supabaseServidor();
  const contexto = await construirContexto(db);
  if (contexto.length === 0) return [];

  let respuesta: Awaited<ReturnType<typeof recomendarConIA>> | null = null;
  let errorGeneral: string | null = null;
  try {
    respuesta = await recomendarConIA(contexto, idioma);
  } catch (e) {
    errorGeneral = (e as Error).message.slice(0, 300);
  }

  const filas = contexto.map((c) => {
    const base = { insumo_id: c.insumo_id, cantidad_regla: cantidadReglaTradicional(c.stock, c.stock_minimo), modelo: MODELO };
    if (!respuesta) return { ...base, error_ia: errorGeneral };
    const item = respuesta.recomendaciones.find((r) => r.insumo_id === c.insumo_id);
    if (!item) return { ...base, error_ia: "La IA no devolvió este insumo" };
    const v = validarItem(item, c);
    if (!v.ok) return { ...base, error_ia: `Salida descartada: ${v.motivo}` };
    return { ...base, cantidad_ia: v.cantidad, justificacion_ia: item.justificacion, urgencia: `${item.urgencia} · ${item.cuando}` };
  });

  await db.from("recomendaciones").delete().eq("estado", "pendiente");
  const { data, error } = await db.from("recomendaciones").insert(filas).select();
  if (error) throw new Error(error.message);
  return data;
}
