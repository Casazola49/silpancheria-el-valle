"use client";

import Image from "next/image";
import { useI18n } from "@/i18n/I18n";
import {
  getAssetAlt,
  getIngredientAsset,
  type AssetLang,
  type IngredientLookupInput,
} from "@/lib/assets";

export type InsumoThumbSize = "xs" | "sm" | "md" | "lg";

export interface InsumoThumbProps {
  insumo: IngredientLookupInput;
  size?: InsumoThumbSize;
  className?: string;
  /** Optional language override for localized alt text. */
  lang?: AssetLang;
  /** Optional explicit alt override. */
  alt?: string;
}

const SIZE_CONFIG: Record<InsumoThumbSize, { frame: string; px: number }> = {
  xs: { frame: "w-7 h-7 p-1 rounded-lg", px: 20 },
  sm: { frame: "w-9 h-9 p-1.5 rounded-xl", px: 24 },
  md: { frame: "w-11 h-11 p-1.5 rounded-xl", px: 32 },
  lg: { frame: "w-14 h-14 p-2 rounded-2xl", px: 40 },
};

export function InsumoThumb({
  insumo,
  size = "sm",
  className = "",
  lang,
  alt,
}: InsumoThumbProps) {
  const { idioma } = useI18n();
  const resolvedLang = lang ?? idioma;
  const asset = getIngredientAsset(insumo);
  const config = SIZE_CONFIG[size];
  const isSvg = asset.src.endsWith(".svg");
  const resolvedAlt = alt ?? getAssetAlt(asset, resolvedLang);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border shadow-2xs ${config.frame} ${className}`}
      style={{
        backgroundColor: `${asset.accent}14`,
        borderColor: `${asset.accent}38`,
      }}
      title={resolvedAlt}
    >
      <Image
        src={asset.src}
        alt={resolvedAlt}
        width={config.px}
        height={config.px}
        unoptimized={isSvg}
        className="w-full h-full object-contain"
      />
    </span>
  );
}
