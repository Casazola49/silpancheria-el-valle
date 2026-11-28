export type MenuAssetCategory = "Platos" | "Bebidas";
export type MenuAssetArea = "Cocina" | "Barra";
export type AssetLang = "es" | "en";

export type MenuItemAsset = {
  id: string;
  slug: string;
  src: string;
  fallbackSrc: string;
  altEs: string;
  altEn: string;
  shortEs: string;
  shortEn: string;
  badgeColor: string;
  accent: string;
  category: MenuAssetCategory;
  area: MenuAssetArea;
  isFallback?: boolean;
};

export type IngredientAsset = {
  id: string;
  slug: string;
  src: string;
  icon: string;
  altEs: string;
  altEn: string;
  accent: string;
  badgeColor: string;
  unit?: "g" | "ml" | "unid";
  isTakeawayPackaging?: boolean;
  isFallback?: boolean;
};

export type BrandAsset = {
  src: string;
  altEs: string;
  altEn: string;
  width: number;
  height: number;
};

export type MenuLookupInput =
  | string
  | null
  | undefined
  | {
      id?: string | null;
      producto_id?: string | null;
      nombre?: string | null;
      categoria?: string | null;
      area?: string | null;
    };

export type IngredientLookupInput =
  | string
  | null
  | undefined
  | {
      id?: string | null;
      insumo_id?: string | null;
      nombre?: string | null;
    };

export const BRAND_ASSETS = {
  hero: {
    src: "/images/brand/hero-valle.webp",
    altEs: "Mesa tradicional cochabambina de Silpanchería El Valle con silpancho clásico, trancapecho, jugo de naranja natural y sarza de locoto",
    altEn: "Traditional Cochabamba spread at Silpanchería El Valle featuring classic silpancho, trancapecho, fresh orange juice, and locoto sarza",
    width: 1280,
    height: 720,
  },
  logo: {
    src: "/images/brand/logo-el-valle.svg",
    altEs: "Emblema de Silpanchería El Valle",
    altEn: "Silpanchería El Valle emblem",
    width: 64,
    height: 64,
  },
  modalidadMesa: {
    src: "/images/brand/modalidad-mesa.svg",
    altEs: "Servicio en mesa",
    altEn: "Dine-in table service",
    width: 64,
    height: 64,
  },
  modalidadLlevar: {
    src: "/images/brand/modalidad-llevar.svg",
    altEs: "Pedido para llevar con envase ecológico",
    altEn: "Takeaway order with eco-friendly container",
    width: 64,
    height: 64,
  },
  areaCocina: {
    src: "/images/brand/area-cocina.svg",
    altEs: "Área de Cocina",
    altEn: "Kitchen station",
    width: 64,
    height: 64,
  },
  areaBarra: {
    src: "/images/brand/area-barra.svg",
    altEs: "Área de Barra",
    altEn: "Bar station",
    width: 64,
    height: 64,
  },
  fallbackDish: {
    src: "/images/menu/plato-fallback.svg",
    altEs: "Plato tradicional de Silpanchería El Valle",
    altEn: "Traditional dish from Silpanchería El Valle",
    width: 256,
    height: 256,
  },
  fallbackDrink: {
    src: "/images/menu/bebida-fallback.svg",
    altEs: "Bebida fresca de Silpanchería El Valle",
    altEn: "Fresh drink from Silpanchería El Valle",
    width: 256,
    height: 256,
  },
  fallbackIngredient: {
    src: "/images/ingredients/insumo-fallback.svg",
    altEs: "Insumo de cocina de Silpanchería El Valle",
    altEn: "Kitchen ingredient from Silpanchería El Valle",
    width: 64,
    height: 64,
  },
} as const satisfies Record<string, BrandAsset>;

export const MENU_ITEM_ASSETS: Record<string, MenuItemAsset> = {
  "silpancho-clasico": {
    id: "PROD-01",
    slug: "silpancho-clasico",
    src: "/images/menu/silpancho-clasico.webp",
    fallbackSrc: BRAND_ASSETS.fallbackDish.src,
    altEs: "Silpancho Clásico Cochabambino con carne apanada, arroz, papas fritas, huevo frito y sarza fresca",
    altEn: "Classic Cochabamba Silpancho with crispy breaded beef, rice, fried potatoes, fried egg, and fresh sarza",
    shortEs: "Silpancho Clásico",
    shortEn: "Classic Silpancho",
    badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
    accent: "#D97706",
    category: "Platos",
    area: "Cocina",
  },
  "silpancho-especial": {
    id: "PROD-02",
    slug: "silpancho-especial",
    src: "/images/menu/silpancho-especial.webp",
    fallbackSrc: BRAND_ASSETS.fallbackDish.src,
    altEs: "Silpancho Especial con doble huevo frito, extra carne apanada, papas, arroz y sarza de tomate, cebolla y locoto",
    altEn: "Special Silpancho with double fried egg, extra breaded beef cutlet, fried potatoes, rice, and fresh sarza",
    shortEs: "Silpancho Especial",
    shortEn: "Special Silpancho",
    badgeColor: "bg-orange-100 text-orange-900 border-orange-200",
    accent: "#C2410C",
    category: "Platos",
    area: "Cocina",
  },
  trancapecho: {
    id: "PROD-03",
    slug: "trancapecho",
    src: "/images/menu/trancapecho.webp",
    fallbackSrc: BRAND_ASSETS.fallbackDish.src,
    altEs: "Trancapecho cochabambino en pan marraqueta crocante relleno de carne apanada, huevo, papas, arroz y sarza",
    altEn: "Cochabamba Trancapecho sandwich in crusty bread loaded with breaded beef, fried egg, potatoes, rice, and sarza",
    shortEs: "Trancapecho",
    shortEn: "Trancapecho",
    badgeColor: "bg-red-100 text-red-900 border-red-200",
    accent: "#B91C1C",
    category: "Platos",
    area: "Cocina",
  },
  "jugo-naranja": {
    id: "PROD-04",
    slug: "jugo-naranja",
    src: "/images/menu/jugo-naranja.webp",
    fallbackSrc: BRAND_ASSETS.fallbackDrink.src,
    altEs: "Jugo de Naranja Natural de 400 ml recién exprimido en vaso frío con rodaja de naranja",
    altEn: "Freshly squeezed 400 ml Natural Orange Juice in a chilled glass with orange slice",
    shortEs: "Jugo de Naranja",
    shortEn: "Fresh Orange Juice",
    badgeColor: "bg-amber-50 text-orange-800 border-orange-200",
    accent: "#EA580C",
    category: "Bebidas",
    area: "Barra",
  },
  "soda-personal": {
    id: "PROD-05",
    slug: "soda-personal",
    src: "/images/menu/soda-personal.webp",
    fallbackSrc: BRAND_ASSETS.fallbackDrink.src,
    altEs: "Soda o gaseosa personal fría de 500 ml acompañada de vaso con hielo y rodaja de limón",
    altEn: "Chilled 500 ml personal soda bottle served with an iced glass and lime wedge",
    shortEs: "Soda Personal",
    shortEn: "Personal Soda",
    badgeColor: "bg-sky-100 text-sky-900 border-sky-200",
    accent: "#0284C7",
    category: "Bebidas",
    area: "Barra",
  },
};

export const MENU_FALLBACK_DISH: MenuItemAsset = {
  id: "PROD-FALLBACK-PLATO",
  slug: "plato-fallback",
  src: BRAND_ASSETS.fallbackDish.src,
  fallbackSrc: BRAND_ASSETS.fallbackDish.src,
  altEs: BRAND_ASSETS.fallbackDish.altEs,
  altEn: BRAND_ASSETS.fallbackDish.altEn,
  shortEs: "Plato",
  shortEn: "Dish",
  badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
  accent: "#D97706",
  category: "Platos",
  area: "Cocina",
  isFallback: true,
};

export const MENU_FALLBACK_DRINK: MenuItemAsset = {
  id: "PROD-FALLBACK-BEBIDA",
  slug: "bebida-fallback",
  src: BRAND_ASSETS.fallbackDrink.src,
  fallbackSrc: BRAND_ASSETS.fallbackDrink.src,
  altEs: BRAND_ASSETS.fallbackDrink.altEs,
  altEn: BRAND_ASSETS.fallbackDrink.altEn,
  shortEs: "Bebida",
  shortEn: "Drink",
  badgeColor: "bg-sky-100 text-sky-900 border-sky-200",
  accent: "#0284C7",
  category: "Bebidas",
  area: "Barra",
  isFallback: true,
};

export const INGREDIENT_ASSETS: Record<string, IngredientAsset> = {
  "carne-res": {
    id: "INS-01",
    slug: "carne-res",
    src: "/images/ingredients/carne-res.svg",
    icon: "🥩",
    altEs: "Carne de res en filete para apanar",
    altEn: "Beef steak fillet for breading",
    accent: "#DC2626",
    badgeColor: "bg-red-50 text-red-800 border-red-200",
    unit: "g",
  },
  "arroz-blanco": {
    id: "INS-02",
    slug: "arroz-blanco",
    src: "/images/ingredients/arroz-blanco.svg",
    icon: "🍚",
    altEs: "Arroz blanco cocido en cuenco de arcilla",
    altEn: "Steamed white rice in clay bowl",
    accent: "#B45309",
    badgeColor: "bg-stone-100 text-stone-800 border-stone-200",
    unit: "g",
  },
  "papa-blanca": {
    id: "INS-03",
    slug: "papa-blanca",
    src: "/images/ingredients/papa-blanca.svg",
    icon: "🥔",
    altEs: "Papa blanca fresca de Cochabamba",
    altEn: "Fresh Cochabamba white potatoes",
    accent: "#CA8A04",
    badgeColor: "bg-amber-50 text-amber-900 border-amber-200",
    unit: "g",
  },
  "huevo-granja": {
    id: "INS-04",
    slug: "huevo-granja",
    src: "/images/ingredients/huevo-granja.svg",
    icon: "🥚",
    altEs: "Huevo fresco de granja",
    altEn: "Fresh farm egg",
    accent: "#D97706",
    badgeColor: "bg-yellow-50 text-amber-900 border-amber-200",
    unit: "unid",
  },
  "pan-molido": {
    id: "INS-05",
    slug: "pan-molido",
    src: "/images/ingredients/pan-molido.svg",
    icon: "🥖",
    altEs: "Pan molido dorado para apanar",
    altEn: "Golden breadcrumbs for breading",
    accent: "#C2410C",
    badgeColor: "bg-orange-50 text-orange-900 border-orange-200",
    unit: "g",
  },
  "pan-marraqueta": {
    id: "INS-06",
    slug: "pan-marraqueta",
    src: "/images/ingredients/pan-marraqueta.svg",
    icon: "🍞",
    altEs: "Pan marraqueta o pan redondo grande",
    altEn: "Crusty marraqueta / large round bread roll",
    accent: "#B45309",
    badgeColor: "bg-amber-50 text-amber-900 border-amber-200",
    unit: "unid",
  },
  "tomate-fresco": {
    id: "INS-07",
    slug: "tomate-fresco",
    src: "/images/ingredients/tomate-fresco.svg",
    icon: "🍅",
    altEs: "Tomate fresco para sarza",
    altEn: "Fresh tomato for sarza",
    accent: "#DC2626",
    badgeColor: "bg-red-50 text-red-800 border-red-200",
    unit: "g",
  },
  "cebolla-roja": {
    id: "INS-08",
    slug: "cebolla-roja",
    src: "/images/ingredients/cebolla-roja.svg",
    icon: "🧅",
    altEs: "Cebolla roja fresca para sarza",
    altEn: "Fresh red onion for sarza",
    accent: "#9D174D",
    badgeColor: "bg-pink-50 text-pink-900 border-pink-200",
    unit: "g",
  },
  "locoto-fresco": {
    id: "INS-09",
    slug: "locoto-fresco",
    src: "/images/ingredients/locoto-fresco.svg",
    icon: "🌶️",
    altEs: "Locoto fresco boliviano para sarza",
    altEn: "Fresh Bolivian locoto pepper for sarza",
    accent: "#16A34A",
    badgeColor: "bg-green-50 text-green-800 border-green-200",
    unit: "g",
  },
  "aceite-vegetal": {
    id: "INS-10",
    slug: "aceite-vegetal",
    src: "/images/ingredients/aceite-vegetal.svg",
    icon: "🫗",
    altEs: "Aceite vegetal para fritura",
    altEn: "Vegetable frying oil",
    accent: "#D97706",
    badgeColor: "bg-yellow-50 text-yellow-900 border-yellow-200",
    unit: "ml",
  },
  "naranja-fresca": {
    id: "INS-11",
    slug: "naranja-fresca",
    src: "/images/ingredients/naranja-fresca.svg",
    icon: "🍊",
    altEs: "Naranja fresca para jugo natural",
    altEn: "Fresh oranges for natural juice",
    accent: "#EA580C",
    badgeColor: "bg-orange-50 text-orange-800 border-orange-200",
    unit: "g",
  },
  "soda-botella": {
    id: "INS-12",
    slug: "soda-botella",
    src: "/images/ingredients/soda-botella.svg",
    icon: "🥤",
    altEs: "Soda o gaseosa en botella personal de 500 ml",
    altEn: "Personal 500 ml soda bottle",
    accent: "#0284C7",
    badgeColor: "bg-sky-50 text-sky-900 border-sky-200",
    unit: "unid",
  },
  "envase-desechable": {
    id: "INS-13",
    slug: "envase-desechable",
    src: "/images/ingredients/envase-desechable.svg",
    icon: "📦",
    altEs: "Envase desechable ecológico para pedidos para llevar",
    altEn: "Eco-friendly disposable takeaway container",
    accent: "#15803D",
    badgeColor: "bg-lime-50 text-lime-900 border-lime-200",
    unit: "unid",
    isTakeawayPackaging: true,
  },
};

export const INGREDIENT_FALLBACK: IngredientAsset = {
  id: "INS-FALLBACK",
  slug: "insumo-fallback",
  src: BRAND_ASSETS.fallbackIngredient.src,
  icon: "🧂",
  altEs: BRAND_ASSETS.fallbackIngredient.altEs,
  altEn: BRAND_ASSETS.fallbackIngredient.altEn,
  accent: "#78716C",
  badgeColor: "bg-stone-100 text-stone-700 border-stone-200",
  isFallback: true,
};

/**
 * Normalizes Spanish/English product or ingredient names, IDs, or slugs
 * into lowercase ASCII hyphen-separated keys without diacritics.
 */
export function normalizeAssetKey(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MENU_BY_KEY: Record<string, MenuItemAsset> = {
  // Codes
  "prod-01": MENU_ITEM_ASSETS["silpancho-clasico"],
  "prod-02": MENU_ITEM_ASSETS["silpancho-especial"],
  "prod-03": MENU_ITEM_ASSETS.trancapecho,
  "prod-04": MENU_ITEM_ASSETS["jugo-naranja"],
  "prod-05": MENU_ITEM_ASSETS["soda-personal"],
  // Slugs & exact normalized DB names
  "silpancho-clasico": MENU_ITEM_ASSETS["silpancho-clasico"],
  "silpancho-clasico-cochabambino": MENU_ITEM_ASSETS["silpancho-clasico"],
  "silpancho-especial": MENU_ITEM_ASSETS["silpancho-especial"],
  "silpancho-especial-doble-huevo-y-extra-carne": MENU_ITEM_ASSETS["silpancho-especial"],
  trancapecho: MENU_ITEM_ASSETS.trancapecho,
  "trancapecho-silpancho-en-pan": MENU_ITEM_ASSETS.trancapecho,
  "jugo-naranja": MENU_ITEM_ASSETS["jugo-naranja"],
  "jugo-de-naranja": MENU_ITEM_ASSETS["jugo-naranja"],
  "jugo-de-naranja-natural-400-ml": MENU_ITEM_ASSETS["jugo-naranja"],
  "soda-personal": MENU_ITEM_ASSETS["soda-personal"],
  "soda-gaseosa-personal-500-ml": MENU_ITEM_ASSETS["soda-personal"],
  "gaseosa-personal": MENU_ITEM_ASSETS["soda-personal"],
};

const INGREDIENT_BY_KEY: Record<string, IngredientAsset> = {
  // Codes
  "ins-01": INGREDIENT_ASSETS["carne-res"],
  "ins-02": INGREDIENT_ASSETS["arroz-blanco"],
  "ins-03": INGREDIENT_ASSETS["papa-blanca"],
  "ins-04": INGREDIENT_ASSETS["huevo-granja"],
  "ins-05": INGREDIENT_ASSETS["pan-molido"],
  "ins-06": INGREDIENT_ASSETS["pan-marraqueta"],
  "ins-07": INGREDIENT_ASSETS["tomate-fresco"],
  "ins-08": INGREDIENT_ASSETS["cebolla-roja"],
  "ins-09": INGREDIENT_ASSETS["locoto-fresco"],
  "ins-10": INGREDIENT_ASSETS["aceite-vegetal"],
  "ins-11": INGREDIENT_ASSETS["naranja-fresca"],
  "ins-12": INGREDIENT_ASSETS["soda-botella"],
  "ins-13": INGREDIENT_ASSETS["envase-desechable"],
  // Slugs & exact normalized DB names
  "carne-res": INGREDIENT_ASSETS["carne-res"],
  "carne-de-res-filete-para-apanar": INGREDIENT_ASSETS["carne-res"],
  "arroz-blanco": INGREDIENT_ASSETS["arroz-blanco"],
  "papa-blanca": INGREDIENT_ASSETS["papa-blanca"],
  "huevo-granja": INGREDIENT_ASSETS["huevo-granja"],
  "huevo-fresco-de-granja": INGREDIENT_ASSETS["huevo-granja"],
  "pan-molido": INGREDIENT_ASSETS["pan-molido"],
  "pan-molido-para-apanar": INGREDIENT_ASSETS["pan-molido"],
  "pan-marraqueta": INGREDIENT_ASSETS["pan-marraqueta"],
  "pan-marraqueta-redondo-grande": INGREDIENT_ASSETS["pan-marraqueta"],
  "tomate-fresco": INGREDIENT_ASSETS["tomate-fresco"],
  "tomate-fresco-para-sarza": INGREDIENT_ASSETS["tomate-fresco"],
  "cebolla-roja": INGREDIENT_ASSETS["cebolla-roja"],
  "cebolla-roja-para-sarza": INGREDIENT_ASSETS["cebolla-roja"],
  "locoto-fresco": INGREDIENT_ASSETS["locoto-fresco"],
  "locoto-fresco-para-sarza": INGREDIENT_ASSETS["locoto-fresco"],
  "aceite-vegetal": INGREDIENT_ASSETS["aceite-vegetal"],
  "aceite-vegetal-de-fritura": INGREDIENT_ASSETS["aceite-vegetal"],
  "naranja-fresca": INGREDIENT_ASSETS["naranja-fresca"],
  "naranja-fresca-para-jugo": INGREDIENT_ASSETS["naranja-fresca"],
  "soda-botella": INGREDIENT_ASSETS["soda-botella"],
  "soda-gaseosa-botella-500-ml": INGREDIENT_ASSETS["soda-botella"],
  "envase-desechable": INGREDIENT_ASSETS["envase-desechable"],
  "envase-desechable-solo-para-llevar": INGREDIENT_ASSETS["envase-desechable"],
};

const DRINK_HINT_REGEX =
  /\b(bebida|bebidas|barra|jugo|naranja|soda|gaseosa|refresco|chicha|mocochinchi|agua|cerveza|limonada|drink|drinks|bar|juice|beverage)\b/;

function matchMenuByKey(key: string): MenuItemAsset | null {
  if (!key) return null;
  if (MENU_BY_KEY[key]) return MENU_BY_KEY[key];

  if (key.includes("trancapecho") || key.includes("en-pan")) {
    return MENU_ITEM_ASSETS.trancapecho;
  }
  if (key.includes("especial") || key.includes("doble-huevo") || key.includes("extra-carne")) {
    return MENU_ITEM_ASSETS["silpancho-especial"];
  }
  if (key.includes("silpancho")) {
    return MENU_ITEM_ASSETS["silpancho-clasico"];
  }
  if (key.includes("naranja") || key.includes("jugo")) {
    return MENU_ITEM_ASSETS["jugo-naranja"];
  }
  if (key.includes("soda") || key.includes("gaseosa")) {
    return MENU_ITEM_ASSETS["soda-personal"];
  }
  return null;
}

function matchIngredientByKey(key: string): IngredientAsset | null {
  if (!key) return null;
  if (INGREDIENT_BY_KEY[key]) return INGREDIENT_BY_KEY[key];

  if (key.includes("envase") || key.includes("desechable") || key.includes("llevar")) {
    return INGREDIENT_ASSETS["envase-desechable"];
  }
  if (key.includes("carne") || key.includes("filete") || key.includes("res")) {
    return INGREDIENT_ASSETS["carne-res"];
  }
  if (key.includes("arroz")) {
    return INGREDIENT_ASSETS["arroz-blanco"];
  }
  if (key.includes("papa")) {
    return INGREDIENT_ASSETS["papa-blanca"];
  }
  if (key.includes("huevo")) {
    return INGREDIENT_ASSETS["huevo-granja"];
  }
  if (key.includes("molido") || key.includes("apanar")) {
    return INGREDIENT_ASSETS["pan-molido"];
  }
  if (key.includes("marraqueta") || key.includes("redondo") || key.includes("pan")) {
    return INGREDIENT_ASSETS["pan-marraqueta"];
  }
  if (key.includes("tomate")) {
    return INGREDIENT_ASSETS["tomate-fresco"];
  }
  if (key.includes("cebolla")) {
    return INGREDIENT_ASSETS["cebolla-roja"];
  }
  if (key.includes("locoto")) {
    return INGREDIENT_ASSETS["locoto-fresco"];
  }
  if (key.includes("aceite") || key.includes("fritura")) {
    return INGREDIENT_ASSETS["aceite-vegetal"];
  }
  if (key.includes("naranja")) {
    return INGREDIENT_ASSETS["naranja-fresca"];
  }
  if (key.includes("soda") || key.includes("gaseosa") || key.includes("botella")) {
    return INGREDIENT_ASSETS["soda-botella"];
  }
  return null;
}

/**
 * Resolves a menu item's visual asset from a product ID (`PROD-01`),
 * exact DB name, normalized slug, or product object. Always returns a
 * safe dish or drink fallback for unknown future items.
 */
export function getMenuItemAsset(
  nameOrSlug: MenuLookupInput,
  categoryHint?: string | null,
): MenuItemAsset {
  const candidates: string[] = [];
  let effectiveCategoryHint = categoryHint ?? "";

  if (typeof nameOrSlug === "string") {
    candidates.push(nameOrSlug);
  } else if (nameOrSlug && typeof nameOrSlug === "object") {
    if (nameOrSlug.id) candidates.push(nameOrSlug.id);
    if (nameOrSlug.producto_id) candidates.push(nameOrSlug.producto_id);
    if (nameOrSlug.nombre) candidates.push(nameOrSlug.nombre);
    if (!effectiveCategoryHint) {
      effectiveCategoryHint = `${nameOrSlug.categoria ?? ""} ${nameOrSlug.area ?? ""}`.trim();
    }
  }

  for (const candidate of candidates) {
    const found = matchMenuByKey(normalizeAssetKey(candidate));
    if (found) return found;
  }

  const combinedForFallback = normalizeAssetKey(
    `${effectiveCategoryHint} ${candidates.join(" ")}`,
  ).replace(/-/g, " ");

  if (DRINK_HINT_REGEX.test(combinedForFallback)) {
    return MENU_FALLBACK_DRINK;
  }
  return MENU_FALLBACK_DISH;
}

/**
 * Resolves an ingredient/insumo visual asset from an ID (`INS-01`..`INS-13`),
 * exact DB name, normalized slug, or insumo object. Falls back cleanly.
 */
export function getIngredientAsset(nameOrSlug: IngredientLookupInput): IngredientAsset {
  const candidates: string[] = [];

  if (typeof nameOrSlug === "string") {
    candidates.push(nameOrSlug);
  } else if (nameOrSlug && typeof nameOrSlug === "object") {
    if (nameOrSlug.insumo_id) candidates.push(nameOrSlug.insumo_id);
    if (nameOrSlug.id) candidates.push(nameOrSlug.id);
    if (nameOrSlug.nombre) candidates.push(nameOrSlug.nombre);
  }

  for (const candidate of candidates) {
    const found = matchIngredientByKey(normalizeAssetKey(candidate));
    if (found) return found;
  }

  return INGREDIENT_FALLBACK;
}

/** Returns localized alt text for any menu, ingredient, or brand asset. */
export function getAssetAlt(
  asset: { altEs: string; altEn: string },
  lang: AssetLang = "es",
): string {
  return lang === "en" ? asset.altEn : asset.altEs;
}

/** Every unique public asset path referenced by this registry (useful for integrity tests). */
export const ALL_ASSET_PATHS: readonly string[] = Array.from(
  new Set([
    ...Object.values(BRAND_ASSETS).map((a) => a.src),
    ...Object.values(MENU_ITEM_ASSETS).map((a) => a.src),
    ...Object.values(INGREDIENT_ASSETS).map((a) => a.src),
  ]),
);
