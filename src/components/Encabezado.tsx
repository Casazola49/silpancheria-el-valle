"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SoundToggle } from "@/components/SoundToggle";
import { SelectorIdioma, useI18n } from "@/i18n/I18n";
import { BRAND_ASSETS, getAssetAlt } from "@/lib/assets";
import { playSound } from "@/lib/sound";

type StationKey = "mesero" | "cocina" | "admin";

interface StationNavItem {
  key: StationKey;
  href: string;
  label: string;
  activeClass: string;
  dotClass: string;
}

export function Encabezado() {
  const { t, idioma } = useI18n();
  const ruta = usePathname();

  const enlaces: StationNavItem[] = [
    {
      key: "mesero",
      href: "/mesero",
      label: t("rol.mesero"),
      activeClass: "bg-terracotta text-white shadow-sm shadow-terracotta/25 border-terracotta",
      dotClass: "bg-terracotta",
    },
    {
      key: "cocina",
      href: "/cocina",
      label: t("rol.cocina"),
      activeClass: "bg-[#2C3A42] text-maize-soft shadow-sm shadow-ink/15 border-maize/60",
      dotClass: "bg-maize",
    },
    {
      key: "admin",
      href: "/admin",
      label: t("rol.admin"),
      activeClass: "bg-ink text-canvas shadow-sm shadow-ink/20 border-ink",
      dotClass: "bg-valley",
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF6F0]/90 backdrop-blur-md border-b border-[#E5D9C7]">
      <div className="aguayo-stripe" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
        {/* Brand Lockup */}
        <Link
          href="/"
          aria-label={t("nav.inicio")}
          onClick={() => playSound("filterSwitch")}
          className="group inline-flex items-center gap-2.5 shrink-0 rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
        >
          <span className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl overflow-hidden shadow-xs ring-1 ring-border-warm transition-transform duration-150 group-hover:scale-[1.03] group-active:scale-[0.97]">
            <Image
              src={BRAND_ASSETS.logo.src}
              alt={getAssetAlt(BRAND_ASSETS.logo, idioma)}
              width={40}
              height={40}
              unoptimized
              className="w-full h-full object-cover"
            />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-base sm:text-lg font-semibold leading-none tracking-tight text-ink group-hover:text-terracotta transition-colors">
              {t("app.titulo")}
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-terracotta/90">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-maize" />
              {t("nav.ciudad")}
            </span>
          </span>
        </Link>

        {/* Right Utility Cluster (order-2 on mobile so controls sit beside brand, order-3 on desktop) */}
        <div className="flex items-center gap-2 shrink-0 md:order-3">
          <SoundToggle />
          <SelectorIdioma />
        </div>

        {/* Station Navigation Pills */}
        <nav
          aria-label={t("nav.estaciones")}
          className="order-3 md:order-2 w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 md:mx-auto"
        >
          {enlaces.map((e) => {
            const activo = ruta.startsWith(e.href);
            return (
              <Link
                key={e.href}
                href={e.href}
                aria-current={activo ? "page" : undefined}
                onClick={() => playSound("filterSwitch")}
                className={`inline-flex items-center gap-2 min-h-9 rounded-xl border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
                  activo
                    ? e.activeClass
                    : "border-transparent bg-surface-warm/70 text-ink-muted hover:border-border-warm hover:bg-surface hover:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    activo
                      ? e.key === "cocina"
                        ? "bg-maize"
                        : "bg-white/90"
                      : e.dotClass
                  }`}
                />
                {e.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
