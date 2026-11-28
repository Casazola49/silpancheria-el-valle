"use client";
import Link from "next/link";
import { useI18n } from "@/i18n/I18n";

export default function Inicio() {
  const { t } = useI18n();
  const roles = [
    { href: "/mesero", icono: "🧾", titulo: t("rol.mesero"), desc: t("rol.mesero.desc") },
    { href: "/cocina", icono: "🍳", titulo: t("rol.cocina"), desc: t("rol.cocina.desc") },
    { href: "/admin", icono: "📊", titulo: t("rol.admin"), desc: t("rol.admin.desc") },
  ];
  return (
    <div className="py-6 sm:py-12">
      <h1 className="text-3xl sm:text-4xl font-bold">{t("app.titulo")}</h1>
      <p className="text-stone-600 mt-1">{t("app.subtitulo")}</p>
      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        {roles.map((r) => (
          <Link key={r.href} href={r.href}
            className="rounded-2xl bg-white border border-stone-200 p-6 hover:border-amber-400 hover:shadow-md transition">
            <div className="text-4xl">{r.icono}</div>
            <div className="text-lg font-semibold mt-3">{r.titulo}</div>
            <div className="text-sm text-stone-600">{r.desc}</div>
          </Link>
        ))}
      </div>
      <p className="text-xs text-stone-500 mt-8">{t("datos.sinteticos")}</p>
    </div>
  );
}
