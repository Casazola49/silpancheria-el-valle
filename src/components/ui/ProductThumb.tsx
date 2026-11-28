"use client";

import Image from "next/image";
import { useState } from "react";
import { useI18n } from "@/i18n/I18n";
import {
  getAssetAlt,
  getMenuItemAsset,
  type AssetLang,
  type MenuLookupInput,
} from "@/lib/assets";

export type ProductThumbSize = "xs" | "sm" | "md" | "lg" | "card";

export interface ProductThumbProps {
  item: MenuLookupInput;
  size?: ProductThumbSize;
  /** Preload above-the-fold imagery (Next.js 16 replacement for deprecated priority). */
  preload?: boolean;
  className?: string;
  /** Show a corner station badge (Cocina / Barra). */
  showAreaBadge?: boolean;
  /** Optional category hint when passing raw strings not yet in catalog. */
  categoryHint?: string | null;
  /** Optional language override for localized alt text and area badge. */
  lang?: AssetLang;
  /** Optional explicit alt override. */
  alt?: string;
}

const SIZE_CONFIG: Record<
  ProductThumbSize,
  { container: string; sizes: string; badgeSize: string }
> = {
  xs: {
    container: "w-9 h-9 rounded-lg",
    sizes: "36px",
    badgeSize: "hidden",
  },
  sm: {
    container: "w-12 h-12 rounded-xl",
    sizes: "48px",
    badgeSize: "text-[9px] px-1.5 py-0.5 bottom-1 left-1",
  },
  md: {
    container: "w-16 h-16 rounded-xl",
    sizes: "64px",
    badgeSize: "text-[10px] px-1.5 py-0.5 bottom-1 left-1",
  },
  lg: {
    container: "w-24 h-24 rounded-2xl",
    sizes: "96px",
    badgeSize: "text-[10px] px-2 py-0.5 bottom-1.5 left-1.5",
  },
  card: {
    container: "w-full aspect-[4/3] rounded-xl",
    sizes: "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px",
    badgeSize: "text-[11px] px-2 py-0.5 top-2 left-2",
  },
};

export function ProductThumb({
  item,
  size = "md",
  preload = false,
  className = "",
  showAreaBadge = false,
  categoryHint,
  lang,
  alt,
}: ProductThumbProps) {
  const { idioma } = useI18n();
  const resolvedLang = lang ?? idioma;
  const asset = getMenuItemAsset(item, categoryHint);

  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const activeSrc = failedSrc === asset.src ? asset.fallbackSrc : asset.src;
  const isSvg = activeSrc.endsWith(".svg");
  const resolvedAlt = alt ?? getAssetAlt(asset, resolvedLang);
  const config = SIZE_CONFIG[size];

  const isBarra = asset.area === "Barra";
  const areaLabel = isBarra
    ? resolvedLang === "en"
      ? "Bar"
      : "Barra"
    : resolvedLang === "en"
      ? "Kitchen"
      : "Cocina";

  return (
    <div
      className={`relative overflow-hidden shrink-0 border border-border-warm/90 bg-surface-warm ${config.container} ${className}`}
    >
      <Image
        src={activeSrc}
        alt={resolvedAlt}
        fill
        preload={preload}
        unoptimized={isSvg}
        sizes={config.sizes}
        onError={() => {
          if (failedSrc !== asset.src) {
            setFailedSrc(asset.src);
          }
        }}
        className={isSvg ? "object-contain p-1.5" : "object-cover"}
      />

      {showAreaBadge && size !== "xs" && (
        <span
          className={`absolute z-10 inline-flex items-center gap-1 rounded-full font-semibold shadow-xs backdrop-blur-sm border ${config.badgeSize} ${
            isBarra
              ? "bg-barra/92 text-white border-white/25"
              : "bg-terracotta/92 text-white border-white/25"
          }`}
        >
          <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-white/90" />
          {areaLabel}
        </span>
      )}
    </div>
  );
}
