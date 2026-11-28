"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SelectorIdioma, useI18n } from "@/i18n/I18n";

export function Encabezado() {
  const { t } = useI18n();
  const ruta = usePathname();
  const enlaces = [
    { href: "/mesero", label: t("rol.mesero") },
    { href: "/cocina", label: t("rol.cocina") },
    { href: "/admin", label: t("rol.admin") },
  ];
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center gap-3">
        <Link href="/" className="font-bold text-amber-700 whitespace-nowrap">🥩 El Valle</Link>
        <nav className="flex gap-1 overflow-x-auto text-sm">
          {enlaces.map((e) => (
            <Link key={e.href} href={e.href}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${ruta.startsWith(e.href) ? "bg-amber-100 text-amber-900 font-semibold" : "text-stone-600 hover:bg-stone-100"}`}>
              {e.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto"><SelectorIdioma /></div>
      </div>
    </header>
  );
}
