import { describe, expect, test } from "bun:test";
import { cantidadReglaTradicional } from "./regla";
import { validarItem, type ItemIA } from "./validar";

const carne = { insumo_id: "INS-01", stock: 440, stock_minimo: 1500, unidad: "g" };
const huevo = { insumo_id: "INS-04", stock: 10, stock_minimo: 24, unidad: "unid" };
const item = (x: Partial<ItemIA>): ItemIA =>
  ({ insumo_id: "INS-01", cantidad: 3000, cuando: "hoy", urgencia: "alta", justificacion: "Stock bajo tras la hora pico.", ...x });

describe("Regla tradicional (sin IA)", () => {
  test("caso práctico: carne 440 g con mínimo 1500 → 2560 g", () => expect(cantidadReglaTradicional(440, 1500)).toBe(2560));
  test("caso práctico: naranja 500 g con mínimo 2000 → 3500 g", () => expect(cantidadReglaTradicional(500, 2000)).toBe(3500));
  test("no recomienda comprar si el stock está sobre el mínimo", () => expect(cantidadReglaTradicional(1600, 1500)).toBe(0));
});

describe("Guardas sobre la salida de la IA", () => {
  test("acepta una recomendación razonable", () => expect(validarItem(item({}), carne)).toEqual({ ok: true, cantidad: 3000 }));
  test("rechaza cantidades negativas", () => expect(validarItem(item({ cantidad: -5 }), carne).ok).toBe(false));
  test("rechaza cantidades absurdas (> 10× mínimo)", () => expect(validarItem(item({ cantidad: 20000 }), carne).ok).toBe(false));
  test("rechaza si no alcanza el stock mínimo", () => expect(validarItem(item({ cantidad: 500 }), carne).ok).toBe(false));
  test("rechaza insumos que no se enviaron (alucinación)", () => expect(validarItem(item({ insumo_id: "INS-99" }), undefined).ok).toBe(false));
  test("redondea hacia arriba las unidades enteras", () =>
    expect(validarItem(item({ insumo_id: "INS-04", cantidad: 20.2 }), huevo)).toEqual({ ok: true, cantidad: 21 }));
  test("rechaza NaN", () => expect(validarItem(item({ cantidad: Number.NaN }), carne).ok).toBe(false));
});
