"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge, InsumoThumb, LiveDot, ProductThumb } from "@/components/ui";
import { useI18n } from "@/i18n/I18n";
import { BRAND_ASSETS, getAssetAlt } from "@/lib/assets";
import { playSound, useSoundPreferences } from "@/lib/sound";

export default function Inicio() {
  const { t, idioma } = useI18n();
  const { enabled, volume, setPreferences } = useSoundPreferences();
  const [audioPreviewCount, setAudioPreviewCount] = useState(0);

  function handleTestAudio() {
    if (!enabled || volume <= 0) {
      setPreferences({ enabled: true, volume: volume > 0 ? volume : 0.65 });
    }
    playSound("orderConfirm");
    setAudioPreviewCount((n) => n + 1);
  }

  function handleCueSample(cue: "dishAdd" | "drinkAdd" | "kitchenNewOrder") {
    if (!enabled || volume <= 0) {
      setPreferences({ enabled: true, volume: volume > 0 ? volume : 0.65 });
    }
    playSound(cue);
    setAudioPreviewCount((n) => n + 1);
  }

  return (
    <div className="space-y-8 sm:space-y-10 pb-4">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-border-warm bg-ink shadow-xl shadow-ink/10">
        <div className="absolute inset-0">
          <Image
            src={BRAND_ASSETS.hero.src}
            alt={getAssetAlt(BRAND_ASSETS.hero, idioma)}
            fill
            preload
            sizes="(max-width: 1280px) 100vw, 1248px"
            className="object-cover object-[76%_center] sm:object-center"
          />
          {/* Warm editorial left-side scrim for crisp typography while showcasing dishes on the right */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#1D120D]/95 via-[#231812]/82 to-[#231812]/18"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1D120D]/80 via-transparent to-[#1D120D]/25 sm:from-[#1D120D]/50"
          />
        </div>

        <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-11 lg:px-12 lg:py-14 max-w-2xl">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-ink/55 px-3.5 py-1.5 text-xs font-semibold text-maize-soft backdrop-blur-md">
            <LiveDot showLabel={false} tone="ok" />
            <span>{t("home.eyebrow")}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#FAF6F0]">
            {t("app.titulo")}
          </h1>

          <p className="mt-2 font-display text-lg sm:text-xl font-medium text-[#F5C57A]">
            {t("home.kicker")}
          </p>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#EDE3D5] max-w-xl">
            {t("home.descripcion")}
          </p>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/mesero"
              onClick={() => playSound("filterSwitch")}
              className="inline-flex items-center gap-2 min-h-11 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-terracotta/30 hover:bg-terracotta-dark active:scale-[0.98] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maize focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <span>{t("home.abrirPos")}</span>
              <span aria-hidden="true">→</span>
            </Link>

            <button
              key={audioPreviewCount > 0 ? `audio-${audioPreviewCount}` : "audio-idle"}
              type="button"
              onClick={handleTestAudio}
              className={`inline-flex items-center gap-2 min-h-11 rounded-xl border border-white/25 bg-white/12 px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] backdrop-blur-md hover:bg-white/20 active:scale-[0.98] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maize ${
                audioPreviewCount > 0 ? "animate-flash-ok border-maize/70 bg-maize/20" : ""
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="w-4 h-4 text-[#F5C57A]"
              >
                <path d="M11 5L6 9H3v6h3l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
              <span>{t("home.probarAudio")}</span>
            </button>
          </div>

          {/* Interactive Audio Explanation Pill (shown after testing audio) */}
          {audioPreviewCount > 0 && (
            <div className="mt-4 rounded-2xl border border-maize/40 bg-ink/75 px-4 py-3 text-xs text-[#FAF6F0] backdrop-blur-md animate-ticket-in">
              <p className="leading-relaxed text-[#F5E8D6]">{t("home.audioProbado")}</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCueSample("dishAdd")}
                  className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20 active:scale-[0.97] transition"
                >
                  {idioma === "en" ? "Dish · Marimba" : "Plato · Marimba"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCueSample("drinkAdd")}
                  className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20 active:scale-[0.97] transition"
                >
                  {idioma === "en" ? "Drink · Glass" : "Bebida · Cristal"}
                </button>
                <button
                  type="button"
                  onClick={() => handleCueSample("kitchenNewOrder")}
                  className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20 active:scale-[0.97] transition"
                >
                  {idioma === "en" ? "Kitchen · Bell" : "Cocina · Campana"}
                </button>
              </div>
            </div>
          )}

          {/* 3 Visual Highlight Pills */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/60 pl-1.5 pr-3.5 py-1 text-xs font-semibold text-[#FAF6F0] backdrop-blur-md">
              <ProductThumb item="PROD-01" size="xs" className="w-6! h-6! rounded-full! border-white/30" />
              <span>{t("home.pillMenu")}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/60 pl-1.5 pr-3.5 py-1 text-xs font-semibold text-[#FAF6F0] backdrop-blur-md">
              <InsumoThumb insumo="INS-01" size="xs" className="w-6! h-6! p-0.5! rounded-full! bg-white/90!" />
              <span>{t("home.pillInsumos")}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink/60 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6F0] backdrop-blur-md">
              <LiveDot showLabel={false} tone="ok" />
              <span>{t("home.pillRealtime")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Station Cards Section */}
      <section aria-labelledby="estaciones-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="estaciones-heading"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
            >
              {t("home.estacionesTitulo")}
            </h2>
            <p className="mt-1 text-sm text-ink-muted max-w-2xl">
              {t("home.estacionesSub")}
            </p>
          </div>
          <LiveDot className="text-valley" />
        </div>

        <div className="mt-5 grid md:grid-cols-3 gap-5">
          {/* Station 1: Mesero / Caja */}
          <Link
            href="/mesero"
            onClick={() => playSound("filterSwitch")}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xs hover:border-terracotta/60 hover:shadow-lg hover:shadow-terracotta/10 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
          >
            <div className="h-1.5 w-full bg-terracotta" />

            {/* Station Visual Preview */}
            <div className="bg-surface-warm/75 px-5 pt-5 pb-4 border-b border-border-warm/80">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="terracotta" dot>
                  {t("home.meseroTag")}
                </Badge>
                <div className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-surface px-2 py-0.5">
                  <Image
                    src={BRAND_ASSETS.modalidadMesa.src}
                    alt={getAssetAlt(BRAND_ASSETS.modalidadMesa, idioma)}
                    width={16}
                    height={16}
                    unoptimized
                  />
                  <Image
                    src={BRAND_ASSETS.modalidadLlevar.src}
                    alt={getAssetAlt(BRAND_ASSETS.modalidadLlevar, idioma)}
                    width={16}
                    height={16}
                    unoptimized
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2.5">
                <ProductThumb
                  item="PROD-01"
                  size="md"
                  className="shadow-sm group-hover:scale-[1.04] transition-transform"
                />
                <ProductThumb
                  item="PROD-03"
                  size="md"
                  className="shadow-sm group-hover:scale-[1.04] transition-transform delay-75"
                />
                <ProductThumb
                  item="PROD-04"
                  size="md"
                  className="shadow-sm group-hover:scale-[1.04] transition-transform delay-100"
                />
              </div>
            </div>

            {/* Copy & CTA */}
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-xl font-semibold text-ink group-hover:text-terracotta transition-colors">
                {t("rol.mesero")}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t("rol.mesero.desc")}
              </p>
              <p className="mt-3 text-xs font-medium text-terracotta-dark/90">
                {t("home.meseroBullets")}
              </p>

              <div className="mt-auto pt-5 flex items-center justify-between border-t border-border-warm/70 text-sm font-bold text-terracotta">
                <span>{t("home.entrar")}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta-soft text-terracotta group-hover:bg-terracotta group-hover:text-white group-hover:translate-x-0.5 transition-all"
                >
                  →
                </span>
              </div>
            </div>
          </Link>

          {/* Station 2: Cocina / Barra */}
          <Link
            href="/cocina"
            onClick={() => playSound("filterSwitch")}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xs hover:border-barra/60 hover:shadow-lg hover:shadow-barra/10 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-barra focus-visible:ring-offset-2"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-terracotta via-maize to-barra" />

            {/* Station Visual Preview */}
            <div className="bg-surface-warm/75 px-5 pt-5 pb-4 border-b border-border-warm/80">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="barra" dot>
                  {t("home.cocinaTag")}
                </Badge>
                <LiveDot tone="ok" className="text-valley" />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#E8BBA9] bg-terracotta-soft p-2 shadow-xs group-hover:scale-[1.04] transition-transform">
                    <Image
                      src={BRAND_ASSETS.areaCocina.src}
                      alt={getAssetAlt(BRAND_ASSETS.areaCocina, idioma)}
                      width={40}
                      height={40}
                      unoptimized
                    />
                  </span>
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#B2D8E3] bg-barra-soft p-2 shadow-xs group-hover:scale-[1.04] transition-transform delay-75">
                    <Image
                      src={BRAND_ASSETS.areaBarra.src}
                      alt={getAssetAlt(BRAND_ASSETS.areaBarra, idioma)}
                      width={40}
                      height={40}
                      unoptimized
                    />
                  </span>
                </div>
                <div className="flex-1 rounded-xl border border-border-warm bg-surface px-3 py-2 shadow-2xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-ink">
                    <span>#101</span>
                    <span className="text-valley">01:20</span>
                  </div>
                  <div className="mt-1.5 flex gap-1">
                    <span className="h-1.5 flex-1 rounded-full bg-locoto/75" />
                    <span className="h-1.5 flex-1 rounded-full bg-maize" />
                    <span className="h-1.5 flex-1 rounded-full bg-valley" />
                  </div>
                </div>
              </div>
            </div>

            {/* Copy & CTA */}
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-xl font-semibold text-ink group-hover:text-barra transition-colors">
                {t("rol.cocina")}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t("rol.cocina.desc")}
              </p>
              <p className="mt-3 text-xs font-medium text-barra">
                {t("home.cocinaBullets")}
              </p>

              <div className="mt-auto pt-5 flex items-center justify-between border-t border-border-warm/70 text-sm font-bold text-barra">
                <span>{t("home.entrar")}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-barra-soft text-barra group-hover:bg-barra group-hover:text-white group-hover:translate-x-0.5 transition-all"
                >
                  →
                </span>
              </div>
            </div>
          </Link>

          {/* Station 3: Administrador */}
          <Link
            href="/admin"
            onClick={() => playSound("filterSwitch")}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-xs hover:border-ink/50 hover:shadow-lg hover:shadow-ink/10 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
          >
            <div className="h-1.5 w-full bg-ink" />

            {/* Station Visual Preview */}
            <div className="bg-surface-warm/75 px-5 pt-5 pb-4 border-b border-border-warm/80">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="ok" dot>
                  {t("home.adminTag")}
                </Badge>
                <Badge variant="maize">{idioma === "en" ? "AI + Rule" : "IA + Regla"}</Badge>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <InsumoThumb
                  insumo="INS-01"
                  size="md"
                  className="group-hover:scale-[1.06] transition-transform"
                />
                <InsumoThumb
                  insumo="INS-04"
                  size="md"
                  className="group-hover:scale-[1.06] transition-transform delay-75"
                />
                <InsumoThumb
                  insumo="INS-09"
                  size="md"
                  className="group-hover:scale-[1.06] transition-transform delay-100"
                />
                <InsumoThumb
                  insumo="INS-11"
                  size="md"
                  className="group-hover:scale-[1.06] transition-transform delay-150"
                />
                <InsumoThumb
                  insumo="INS-13"
                  size="md"
                  className="group-hover:scale-[1.06] transition-transform delay-200"
                />
              </div>
            </div>

            {/* Copy & CTA */}
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-xl font-semibold text-ink group-hover:text-valley transition-colors">
                {t("rol.admin")}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t("rol.admin.desc")}
              </p>
              <p className="mt-3 text-xs font-medium text-valley">
                {t("home.adminBullets")}
              </p>

              <div className="mt-auto pt-5 flex items-center justify-between border-t border-border-warm/70 text-sm font-bold text-ink">
                <span>{t("home.entrar")}</span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-surface-warm text-ink group-hover:bg-ink group-hover:text-canvas group-hover:translate-x-0.5 transition-all"
                >
                  →
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Subtle Footer Attribution */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-warm/80 bg-surface-warm/60 px-4 py-3 text-xs text-ink-muted">
        <span>{t("datos.sinteticos")}</span>
        <span className="font-semibold text-ink">
          {t("app.titulo")} · {t("nav.ciudad")}
        </span>
      </footer>
    </div>
  );
}
