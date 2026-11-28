// Ejecuta el Caso Práctico oficial contra la base real y verifica los resultados esperados.
// Uso: bun run caso-practico   (reinicia la demo antes y después)
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

let fallos = 0;
function check(nombre: string, obtenido: unknown, esperado: unknown) {
  const ok = String(obtenido) === String(esperado);
  if (!ok) fallos++;
  console.log(`${ok ? "✅" : "❌"} ${nombre}: ${obtenido}${ok ? "" : ` (esperado ${esperado})`}`);
}
async function rpc(fn: string, args: Record<string, unknown> = {}) {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
}

await rpc("reiniciar_demo");

// 1. Alza de precio de la carne
await rpc("actualizar_precio", { p_insumo_id: "INS-01", p_precio_unitario: 0.056, p_observacion: "Caso práctico" });

// 2. Tres pedidos simultáneos
const pedidos = await Promise.all([
  rpc("confirmar_pedido", { p_modalidad: "Mesa", p_mesa: 3, p_lineas: [
    { producto_id: "PROD-01", cantidad: 6 }, { producto_id: "PROD-04", cantidad: 4 }] }),
  rpc("confirmar_pedido", { p_modalidad: "Para llevar", p_mesa: null, p_lineas: [
    { producto_id: "PROD-01", cantidad: 4 }, { producto_id: "PROD-03", cantidad: 4 }, { producto_id: "PROD-05", cantidad: 2 }] }),
  rpc("confirmar_pedido", { p_modalidad: "Mesa", p_mesa: 1, p_lineas: [
    { producto_id: "PROD-03", cantidad: 2 }, { producto_id: "PROD-04", cantidad: 2 }, { producto_id: "PROD-05", cantidad: 2 }] }),
]);
check("Totales de pedidos", pedidos.map((p) => p.total).join(" / "), "208 / 216 / 80");

// 3. Resultados esperados
const { data: inv } = await db.from("estado_inventario").select("*").order("insumo_id");
const stock = Object.fromEntries(inv!.map((i) => [i.insumo_id, i]));
check("Carne INS-01 stock", stock["INS-01"].stock, 440);
check("Carne INS-01 alerta", stock["INS-01"].en_alerta, true);
check("Naranja INS-11 stock", stock["INS-11"].stock, 500);
check("Naranja INS-11 alerta", stock["INS-11"].en_alerta, true);
check("Soda INS-12 stock", stock["INS-12"].stock, 44);
check("Envases INS-13 stock", stock["INS-13"].stock, 92);
check("Insumos en alerta", inv!.filter((i) => i.en_alerta).map((i) => i.insumo_id).join(","), "INS-01,INS-11");

const { data: costos } = await db.from("costos_productos").select("*").order("producto_id");
const c = Object.fromEntries(costos!.map((p) => [p.producto_id, p]));
check("PROD-01 costo", c["PROD-01"].costo_actual, 12.52);
check("PROD-01 margen", c["PROD-01"].margen_actual, 55.3);
check("PROD-02 costo", c["PROD-02"].costo_actual, 17);
check("PROD-02 margen", c["PROD-02"].margen_actual, 51.4);
check("PROD-03 costo", c["PROD-03"].costo_actual, 10.43);
check("PROD-03 margen", c["PROD-03"].margen_actual, 52.6);

const { data: comandas } = await db.from("comandas").select("area, pedido_id");
check("Comandas Cocina / Barra", `${comandas!.filter((x) => x.area === "Cocina").length} / ${comandas!.filter((x) => x.area === "Barra").length}`, "3 / 3");

await rpc("reiniciar_demo");
console.log(fallos === 0 ? "\nCaso práctico OK" : `\n${fallos} verificaciones fallaron`);
process.exit(fallos === 0 ? 0 : 1);
