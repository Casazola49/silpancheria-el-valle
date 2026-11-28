// Evalúa la recomendación de compra con IA contra la regla tradicional en escenarios fijos.
// Uso: bun run evaluar-ia   → escribe docs/evaluacion-ia.md
import { recomendarConIA, MODELO } from "../src/lib/compras/ia";
import { cantidadReglaTradicional } from "../src/lib/compras/regla";
import { validarItem } from "../src/lib/compras/validar";
import type { ContextoInsumo } from "../src/lib/compras/contexto";

const base = { tendencia_precio_pct: 0, consumo_hoy: 0, consumo_teorico_ultimo_dia_historico: 0, mermas_ultimos_7_dias: 0 };
const carne: ContextoInsumo = { ...base, insumo_id: "INS-01", nombre: "Carne de res", unidad: "g", stock: 440, stock_minimo: 1500,
  precio_vigente: 0.056, tendencia_precio_pct: 21.7, consumo_hoy: 2060, consumo_teorico_ultimo_dia_historico: 1010, mermas_ultimos_7_dias: 180 };
const naranja: ContextoInsumo = { ...base, insumo_id: "INS-11", nombre: "Naranja fresca", unidad: "g", stock: 500, stock_minimo: 2000,
  precio_vigente: 0.0072, consumo_hoy: 3000, consumo_teorico_ultimo_dia_historico: 1000, mermas_ultimos_7_dias: 400 };

const escenarios: { nombre: string; idioma: "es" | "en"; contexto: ContextoInsumo[] }[] = [
  { nombre: "Caso práctico oficial (carne + naranja)", idioma: "es", contexto: [carne, naranja] },
  { nombre: "Caso práctico en inglés", idioma: "en", contexto: [carne, naranja] },
  { nombre: "Huevo en unidades enteras", idioma: "es", contexto: [{ ...base, insumo_id: "INS-04", nombre: "Huevo", unidad: "unid",
    stock: 10, stock_minimo: 24, precio_vigente: 0.9, tendencia_precio_pct: 5.9, consumo_hoy: 16, consumo_teorico_ultimo_dia_historico: 9, mermas_ultimos_7_dias: 2 }] },
  { nombre: "Tomate perecible con mucha merma", idioma: "es", contexto: [{ ...base, insumo_id: "INS-07", nombre: "Tomate", unidad: "g",
    stock: 800, stock_minimo: 1000, precio_vigente: 0.008, consumo_hoy: 680, consumo_teorico_ultimo_dia_historico: 340, mermas_ultimos_7_dias: 250 }] },
  { nombre: "Carne con precio bajando", idioma: "es", contexto: [{ ...carne, tendencia_precio_pct: -10 }] },
];

const filas: string[] = [];
let total = 0, validas = 0;
const latencias: number[] = [];
for (const e of escenarios) {
  const t0 = Date.now();
  try {
    const r = await recomendarConIA(e.contexto, e.idioma);
    latencias.push(Date.now() - t0);
    for (const c of e.contexto) {
      total++;
      const item = r.recomendaciones.find((x) => x.insumo_id === c.insumo_id);
      const v = item ? validarItem(item, c) : { ok: false as const, motivo: "no devuelto" };
      if (v.ok) validas++;
      filas.push(`| ${e.nombre} | ${c.insumo_id} | ${cantidadReglaTradicional(c.stock, c.stock_minimo)} ${c.unidad} | ${v.ok ? `${v.cantidad} ${c.unidad}` : `❌ ${v.motivo}`} | ${item ? `${item.urgencia} · ${item.cuando}` : "-"} | ${(item?.justificacion ?? "").replace(/\|/g, "/")} |`);
    }
  } catch (err) {
    for (const c of e.contexto) { total++; filas.push(`| ${e.nombre} | ${c.insumo_id} | ${cantidadReglaTradicional(c.stock, c.stock_minimo)} ${c.unidad} | ❌ error: ${(err as Error).message} | - | - |`); }
  }
}

const prom = latencias.length ? Math.round(latencias.reduce((a, b) => a + b, 0) / latencias.length) : 0;
const md = `# Evaluación de la recomendación de compra con IA

Modelo: \`${MODELO}\` · Fecha: ${new Date().toISOString()} · Generado por \`bun run evaluar-ia\`

## Métricas

- Recomendaciones que pasan las guardas (esquema + rango + llegar al mínimo): **${validas}/${total} (${Math.round((validas / total) * 100)}%)**
- Latencia promedio por llamada: **${prom} ms**
- Si una recomendación no pasa las guardas, la app muestra solo la regla tradicional (ver ADR 0004).

## Resultados por escenario

| Escenario | Insumo | Regla tradicional | IA (validada) | Urgencia | Justificación de la IA |
|---|---|---|---|---|---|
${filas.join("\n")}
`;
await Bun.write("docs/evaluacion-ia.md", md);
console.log(md);
