"use client";
import { useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sound";
import { avanzarComanda } from "@/app/acciones";
import { useI18n } from "@/i18n/I18n";
import { useTablaEnVivo } from "@/lib/useTablaEnVivo";
import type { Area, EstadoComanda } from "@/lib/tipos";

type Comanda = {
  id: number; area: Area; estado: EstadoComanda; actualizado_en: string;
  pedidos: { numero: number; modalidad: string; mesa: number | null; creado_en: string;
    pedido_lineas: { cantidad: number; nota: string | null; productos: { nombre: string; area: Area } }[] };
};

const colores: Record<EstadoComanda, string> = {
  Pendiente: "bg-red-100 text-red-800",
  "En preparación": "bg-amber-100 text-amber-800",
  Listo: "bg-green-100 text-green-800",
};

export default function Cocina() {
  const { t } = useI18n();
  const [area, setArea] = useState<Area>("Cocina");
  const { datos, recargar } = useTablaEnVivo<Comanda[]>(["comandas"], async (db) => {
    const { data, error } = await db.from("comandas")
      .select("id, area, estado, actualizado_en, pedidos(numero, modalidad, mesa, creado_en, pedido_lineas(cantidad, nota, productos(nombre, area)))")
      .order("id");
    if (error) throw error;
    return data as unknown as Comanda[];
  });
  const comandas = (datos ?? []).filter((c) => c.area === area);

  // Reloj para el cronómetro de cada comanda (se refresca cada 15 s).
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setAhora(Date.now());
    const primero = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => { clearTimeout(primero); clearInterval(id); };
  }, []);
  const minutos = (desde: string) => (ahora === null ? 0 : Math.max(0, Math.floor((ahora - new Date(desde).getTime()) / 60_000)));
  const colorTiempo = (m: number) => (m >= 15 ? "text-red-700 font-bold" : m >= 10 ? "text-amber-700 font-semibold" : "text-stone-500");

  // Sonido cuando llega una comanda nueva al área visible.
  const pendientesPrevios = useRef<number | null>(null);
  const pendientes = comandas.filter((c) => c.estado === "Pendiente").length;
  useEffect(() => {
    if (pendientesPrevios.current !== null && pendientes > pendientesPrevios.current) playSound("kitchenNewOrder");
    pendientesPrevios.current = pendientes;
  }, [pendientes]);
  const orden: EstadoComanda[] = ["Pendiente", "En preparación", "Listo"];

  return (
    <div>
      <div className="flex gap-2">
        {(["Cocina", "Barra"] as const).map((a) => (
          <button key={a} onClick={() => setArea(a)}
            className={`rounded-xl px-5 py-2 font-bold ${area === a ? "bg-stone-900 text-white" : "bg-white border border-stone-300"}`}>
            {a === "Cocina" ? "🍳" : "🥤"} {t(`area.${a}`)} ({(datos ?? []).filter((c) => c.area === a && c.estado !== "Listo").length})
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-4">
        {orden.map((estado) => (
          <section key={estado} className="rounded-2xl bg-stone-100 p-3 min-h-40">
            <h2 className="font-semibold text-sm text-stone-600 mb-2">{t(`estado.${estado}`)}</h2>
            {comandas.filter((c) => c.estado === estado).length === 0 && <p className="text-xs text-stone-400">{t("comandas.vacio")}</p>}
            <div className="space-y-3">
              {comandas.filter((c) => c.estado === estado).map((c) => (
                <article key={c.id} className="rounded-xl bg-white border border-stone-200 p-3 shadow-sm">
                  <div className="flex justify-between items-center">
                    <span className="font-bold">{t("comandas.pedido", { n: c.pedidos.numero })}</span>
                    <span className={`text-xs rounded-full px-2 py-0.5 ${colores[c.estado]}`}>
                      {c.pedidos.modalidad === "Mesa" ? `${t("mesero.mesa")} ${c.pedidos.mesa}` : t("mesero.llevar")}
                    </span>
                  </div>
                  {c.estado !== "Listo" && (
                    <div className={`text-xs mt-1 ${colorTiempo(minutos(c.pedidos.creado_en))}`}>
                      ⏱ {t("comandas.hace", { n: minutos(c.pedidos.creado_en) })}
                    </div>
                  )}
                  <ul className="mt-2 text-sm">
                    {c.pedidos.pedido_lineas.filter((l) => l.productos.area === c.area).map((l, i) => (
                      <li key={i}>
                        <b>{l.cantidad}×</b> {l.productos.nombre}
                        {l.nota && <div className="text-xs italic text-amber-800 bg-amber-50 rounded px-1.5 py-0.5 mt-0.5">📝 {l.nota}</div>}
                      </li>
                    ))}
                  </ul>
                  {c.estado !== "Listo" && (
                    <button onClick={async () => { playSound(c.estado === "Pendiente" ? "kitchenStart" : "kitchenReady"); await avanzarComanda(c.id); recargar(); }}
                      className="mt-3 w-full rounded-lg bg-stone-900 text-white py-2 text-sm font-semibold">
                      {t(`comandas.avanzar.${c.estado}`)}
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
