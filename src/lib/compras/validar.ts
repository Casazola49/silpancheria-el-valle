import { z } from "zod";

export const esquemaRespuestaIA = z.object({
  recomendaciones: z.array(z.object({
    insumo_id: z.string(),
    cantidad: z.number(),
    cuando: z.enum(["hoy", "manana", "esta_semana"]),
    urgencia: z.enum(["alta", "media", "baja"]),
    justificacion: z.string().min(10).max(600),
  })),
});
export type RespuestaIA = z.infer<typeof esquemaRespuestaIA>;
export type ItemIA = RespuestaIA["recomendaciones"][number];

export type InsumoParaValidar = { insumo_id: string; stock: number; stock_minimo: number; unidad: string };

/**
 * Guardas deterministas sobre la salida del modelo (mitigación de alucinaciones):
 * - el insumo debe existir en la lista enviada,
 * - la cantidad no puede ser negativa ni absurda (> 10× el stock mínimo),
 * - después de comprar, el stock debe quedar al menos en el mínimo,
 * - las unidades enteras se redondean hacia arriba.
 */
export function validarItem(item: ItemIA, insumo: InsumoParaValidar | undefined): { ok: true; cantidad: number } | { ok: false; motivo: string } {
  if (!insumo) return { ok: false, motivo: `insumo desconocido ${item.insumo_id}` };
  if (!Number.isFinite(item.cantidad) || item.cantidad < 0) return { ok: false, motivo: "cantidad negativa o inválida" };
  if (item.cantidad > insumo.stock_minimo * 10) return { ok: false, motivo: "cantidad fuera de rango (> 10× mínimo)" };
  if (insumo.stock + item.cantidad < insumo.stock_minimo) return { ok: false, motivo: "no alcanza el stock mínimo" };
  const cantidad = insumo.unidad === "unid" ? Math.ceil(item.cantidad) : Math.round(item.cantidad);
  return { ok: true, cantidad };
}
