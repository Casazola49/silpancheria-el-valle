"use server";
import { supabaseServidor } from "@/lib/supabase";
import type { LineaPedido, Modalidad, ResultadoPedido } from "@/lib/tipos";
import { generarRecomendaciones } from "@/lib/compras/recomendar";

type Resultado<T> = { ok: true; data: T } | { ok: false; error: string };

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<Resultado<T>> {
  const { data, error } = await supabaseServidor().rpc(fn, args);
  return error ? { ok: false, error: error.message } : { ok: true, data: data as T };
}

export async function confirmarPedido(modalidad: Modalidad, mesa: number | null, lineas: LineaPedido[]) {
  return rpc<ResultadoPedido>("confirmar_pedido", { p_modalidad: modalidad, p_mesa: mesa, p_lineas: lineas });
}

export async function avanzarComanda(comandaId: number) {
  return rpc<string>("avanzar_comanda", { p_comanda_id: comandaId });
}

/** precioPorUnidadComercial: Bs/kg, Bs/L o Bs/unid; se guarda por g, ml o unid. */
export async function actualizarPrecio(insumoId: string, precioPorUnidadComercial: number, unidad: string) {
  if (!(precioPorUnidadComercial > 0)) return { ok: false, error: "Precio inválido" } as const;
  const precio = unidad === "unid" ? precioPorUnidadComercial : precioPorUnidadComercial / 1000;
  return rpc<null>("actualizar_precio", { p_insumo_id: insumoId, p_precio_unitario: precio, p_observacion: "Actualizado por administrador" });
}

export async function reiniciarDemo() {
  return rpc<null>("reiniciar_demo");
}

export async function pedirRecomendaciones(idioma: "es" | "en") {
  try {
    return { ok: true, data: await generarRecomendaciones(idioma) } as const;
  } catch (e) {
    return { ok: false, error: (e as Error).message } as const;
  }
}

export async function revisarRecomendacion(id: number, estado: "aprobada" | "rechazada") {
  const { error } = await supabaseServidor().from("recomendaciones")
    .update({ estado, revisado_en: new Date().toISOString() }).eq("id", id).eq("estado", "pendiente");
  return error ? { ok: false, error: error.message } : { ok: true, data: null };
}
