import type { SupabaseClient } from "@supabase/supabase-js";

export type ContextoInsumo = {
  insumo_id: string; nombre: string; unidad: string; stock: number; stock_minimo: number;
  precio_vigente: number; tendencia_precio_pct: number | null;
  consumo_hoy: number; consumo_teorico_ultimo_dia_historico: number; mermas_ultimos_7_dias: number;
};

/** Junta los números que la IA necesita. Todos se calculan aquí, nunca los inventa el modelo. */
export async function construirContexto(db: SupabaseClient): Promise<ContextoInsumo[]> {
  const [inv, precios, ventas, recetas, mermas, movs] = await Promise.all([
    db.from("estado_inventario").select("*").eq("en_alerta", true),
    db.from("precios_historicos").select("insumo_id, fecha, precio_unitario").order("fecha"),
    db.from("ventas_historicas").select("producto_id, cantidad, fecha"),
    db.from("recetas").select("producto_id, insumo_id, cantidad"),
    db.from("mermas").select("insumo_id, cantidad, fecha"),
    db.from("movimientos_inventario").select("insumo_id, cantidad, creado_en").like("motivo", "Venta%"),
  ]);
  for (const r of [inv, precios, ventas, recetas, mermas, movs]) if (r.error) throw new Error(r.error.message);

  return inv.data!.map((i) => {
    const hist = precios.data!.filter((p) => p.insumo_id === i.insumo_id).map((p) => Number(p.precio_unitario));
    const tendencia = hist.length >= 2 ? Math.round(((hist.at(-1)! - hist[0]) / hist[0]) * 1000) / 10 : null;
    const consumoHistorico = ventas.data!.reduce((s, v) => {
      const r = recetas.data!.find((x) => x.producto_id === v.producto_id && x.insumo_id === i.insumo_id);
      return s + (r ? Number(r.cantidad) * v.cantidad : 0);
    }, 0);
    const mermas7 = mermas.data!.filter((m) => m.insumo_id === i.insumo_id).reduce((s, m) => s + Number(m.cantidad), 0);
    const consumoHoy = -movs.data!.filter((m) => m.insumo_id === i.insumo_id).reduce((s, m) => s + Number(m.cantidad), 0);
    return {
      insumo_id: i.insumo_id, nombre: i.nombre, unidad: i.unidad,
      stock: Number(i.stock), stock_minimo: Number(i.stock_minimo), precio_vigente: Number(i.precio_vigente),
      tendencia_precio_pct: tendencia, consumo_hoy: consumoHoy,
      consumo_teorico_ultimo_dia_historico: consumoHistorico, mermas_ultimos_7_dias: mermas7,
    };
  });
}
