"use client";

import { useI18n } from "@/i18n/I18n";
import type { AssetLang } from "@/lib/assets";

export type LiveDotTone = "ok" | "terracotta" | "barra" | "warn";

export interface LiveDotProps {
  /** Custom status label; defaults to localized "En vivo" / "Live". */
  label?: string;
  /** Render the text label alongside the pulsing dot (default: true). */
  showLabel?: boolean;
  /** Optional language override when outside or overriding i18n context. */
  lang?: AssetLang;
  /** Accent color tone (default: "ok" valley green). */
  tone?: LiveDotTone;
  className?: string;
}

const CORE_COLOR: Record<LiveDotTone, string> = {
  ok: "bg-valley",
  terracotta: "bg-terracotta",
  barra: "bg-barra",
  warn: "bg-warn",
};

const RING_COLOR: Record<LiveDotTone, string> = {
  ok: "bg-valley/65",
  terracotta: "bg-terracotta/65",
  barra: "bg-barra/65",
  warn: "bg-warn/65",
};

export function LiveDot({
  label,
  showLabel = true,
  lang,
  tone = "ok",
  className = "",
}: LiveDotProps) {
  const { idioma } = useI18n();
  const resolvedLang = lang ?? idioma;
  const text = label ?? (resolvedLang === "en" ? "Live" : "En vivo");

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${className}`}
      aria-label={!showLabel ? text : undefined}
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute inline-flex h-full w-full rounded-full animate-pulse-live ${RING_COLOR[tone]}`}
        />
        <span
          aria-hidden="true"
          className={`relative inline-flex h-2 w-2 rounded-full ${CORE_COLOR[tone]}`}
        />
      </span>
      {showLabel && <span className="leading-none">{text}</span>}
    </span>
  );
}
