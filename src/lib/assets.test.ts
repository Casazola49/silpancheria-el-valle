import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ALL_ASSET_PATHS,
  BRAND_ASSETS,
  INGREDIENT_ASSETS,
  INGREDIENT_FALLBACK,
  MENU_FALLBACK_DISH,
  MENU_FALLBACK_DRINK,
  MENU_ITEM_ASSETS,
  getAssetAlt,
  getIngredientAsset,
  getMenuItemAsset,
  normalizeAssetKey,
} from "./assets";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));

describe("asset registry integrity", () => {
  test("every referenced asset exists on disk and is non-empty", () => {
    expect(ALL_ASSET_PATHS).toHaveLength(27);
    for (const relPath of ALL_ASSET_PATHS) {
      expect(relPath.startsWith("/images/")).toBe(true);
      const absPath = join(PUBLIC_DIR, relPath);
      expect(existsSync(absPath)).toBe(true);
      expect(statSync(absPath).size).toBeGreaterThan(100);
    }
  });

  test("covers all 5 official menu products and all 13 official insumos", () => {
    expect(Object.keys(MENU_ITEM_ASSETS)).toHaveLength(5);
    expect(Object.keys(INGREDIENT_ASSETS)).toHaveLength(13);
  });
});

describe("normalizeAssetKey", () => {
  test("strips Spanish diacritics, punctuation, and extra whitespace", () => {
    expect(normalizeAssetKey("Silpancho Clásico Cochabambino")).toBe(
      "silpancho-clasico-cochabambino",
    );
    expect(normalizeAssetKey("Soda / Gaseosa Personal (500 ml)")).toBe(
      "soda-gaseosa-personal-500-ml",
    );
    expect(normalizeAssetKey("  PROD-01  ")).toBe("prod-01");
    expect(normalizeAssetKey(null)).toBe("");
  });
});

describe("getMenuItemAsset", () => {
  const officialProducts = [
    {
      id: "PROD-01",
      nombre: "Silpancho Clásico Cochabambino",
      categoria: "Platos",
      area: "Cocina",
      expectedSlug: "silpancho-clasico",
    },
    {
      id: "PROD-02",
      nombre: "Silpancho Especial (Doble Huevo y Extra Carne)",
      categoria: "Platos",
      area: "Cocina",
      expectedSlug: "silpancho-especial",
    },
    {
      id: "PROD-03",
      nombre: "Trancapecho (Silpancho en Pan)",
      categoria: "Platos",
      area: "Cocina",
      expectedSlug: "trancapecho",
    },
    {
      id: "PROD-04",
      nombre: "Jugo de Naranja Natural (400 ml)",
      categoria: "Bebidas",
      area: "Barra",
      expectedSlug: "jugo-naranja",
    },
    {
      id: "PROD-05",
      nombre: "Soda / Gaseosa Personal (500 ml)",
      categoria: "Bebidas",
      area: "Barra",
      expectedSlug: "soda-personal",
    },
  ] as const;

  test("resolves all official products by code, exact name, slug, and object", () => {
    for (const p of officialProducts) {
      expect(getMenuItemAsset(p.id).slug).toBe(p.expectedSlug);
      expect(getMenuItemAsset(p.nombre).slug).toBe(p.expectedSlug);
      expect(getMenuItemAsset(p.expectedSlug).slug).toBe(p.expectedSlug);
      expect(getMenuItemAsset(p).slug).toBe(p.expectedSlug);
      expect(getMenuItemAsset(p.id).isFallback).toBeUndefined();
    }
  });

  test("falls back gracefully by category/area or drink keyword for future items", () => {
    const unknownDish = getMenuItemAsset("Pique Macho Cochabambino", "Platos");
    expect(unknownDish).toEqual(MENU_FALLBACK_DISH);
    expect(unknownDish.isFallback).toBe(true);

    const unknownDrinkByHint = getMenuItemAsset("Chicha Morada", "Bebidas");
    expect(unknownDrinkByHint).toEqual(MENU_FALLBACK_DRINK);

    const unknownDrinkByKeyword = getMenuItemAsset("Mocochinchi frío");
    expect(unknownDrinkByKeyword).toEqual(MENU_FALLBACK_DRINK);

    const unknownDrinkByObject = getMenuItemAsset({ nombre: "Limonada", area: "Barra" });
    expect(unknownDrinkByObject).toEqual(MENU_FALLBACK_DRINK);

    expect(getMenuItemAsset(undefined)).toEqual(MENU_FALLBACK_DISH);
  });
});

describe("getIngredientAsset", () => {
  const officialInsumos = [
    ["INS-01", "Carne de res (filete para apanar)", "carne-res"],
    ["INS-02", "Arroz blanco", "arroz-blanco"],
    ["INS-03", "Papa blanca", "papa-blanca"],
    ["INS-04", "Huevo fresco de granja", "huevo-granja"],
    ["INS-05", "Pan molido (para apanar)", "pan-molido"],
    ["INS-06", "Pan marraqueta / redondo grande", "pan-marraqueta"],
    ["INS-07", "Tomate fresco (para sarza)", "tomate-fresco"],
    ["INS-08", "Cebolla roja (para sarza)", "cebolla-roja"],
    ["INS-09", "Locoto fresco (para sarza)", "locoto-fresco"],
    ["INS-10", "Aceite vegetal de fritura", "aceite-vegetal"],
    ["INS-11", "Naranja fresca para jugo", "naranja-fresca"],
    ["INS-12", "Soda / Gaseosa botella 500 ml", "soda-botella"],
    ["INS-13", "Envase desechable (solo para llevar)", "envase-desechable"],
  ] as const;

  test("resolves all 13 official insumos by ID, exact name, slug, and EstadoInsumo shape", () => {
    for (const [id, nombre, slug] of officialInsumos) {
      expect(getIngredientAsset(id).slug).toBe(slug);
      expect(getIngredientAsset(nombre).slug).toBe(slug);
      expect(getIngredientAsset(slug).slug).toBe(slug);
      expect(getIngredientAsset({ insumo_id: id, nombre }).slug).toBe(slug);
      expect(getIngredientAsset(id).isFallback).toBeUndefined();
    }
  });

  test("flags takeaway packaging and falls back gracefully for unknown ingredients", () => {
    expect(getIngredientAsset("INS-13").isTakeawayPackaging).toBe(true);
    expect(getIngredientAsset("Sal de Uyuni")).toEqual(INGREDIENT_FALLBACK);
    expect(getIngredientAsset(null)).toEqual(INGREDIENT_FALLBACK);
  });
});

describe("getAssetAlt & BRAND_ASSETS", () => {
  test("returns bilingual alt text cleanly", () => {
    expect(getAssetAlt(BRAND_ASSETS.hero, "es")).toContain("Silpanchería El Valle");
    expect(getAssetAlt(BRAND_ASSETS.hero, "en")).toContain("Cochabamba");
    expect(getAssetAlt(MENU_ITEM_ASSETS["silpancho-clasico"], "es")).toContain("Silpancho Clásico");
    expect(getAssetAlt(MENU_ITEM_ASSETS["silpancho-clasico"], "en")).toContain("Classic Cochabamba");
  });
});
