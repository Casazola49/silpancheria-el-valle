"use client";
import { useState } from "react";
import { actualizarPrecio, pedirRecomendaciones, reiniciarDemo, revisarRecomendacion } from "@/app/acciones";
import { useI18n } from "@/i18n/I18n";
import { useTablaEnVivo } from "@/lib/useTablaEnVivo";
import { playSound } from "@/lib/sound";
import type { CostoProducto, EstadoInsumo, Recomendacion } from "@/lib/tipos";

type Panel = { inventario: EstadoInsumo[]; costos: CostoProducto[]; recos: Recomendacion[]; ventas: number; pedidos: number };

const bs = (n: number) => `Bs ${Number(n).toFixed(2)}`;
const precioComercial = (i: EstadoInsumo) => (i.unidad === "unid" ? i.precio_vigente : i.precio_vigente * 1000);
const unidadComercial = (u: string) => (u === "g" ? "kg" : u === "ml" ? "L" : "unid");

export default function Admin() {
  const { t, idioma } = useI18n();
  const { datos, recargar } = useTablaEnVivo<Panel>(
    ["insumos", "precios_historicos", "pedidos", "recomendaciones"],
    async (db) => {
      const [inv, costos, recos, ped] = await Promise.all([
        db.from("estado_inventario").select("*").order("insumo_id"),
        db.from("costos_productos").select("*").order("producto_id"),
        db.from("recomendaciones").select("*").order("id", { ascending: false }).limit(10),
        db.from("pedidos").select("total"),
      ]);
      return {
        inventario: (inv.data ?? []) as EstadoInsumo[], costos: (costos.data ?? []) as CostoProducto[],
        recos: (recos.data ?? []) as Recomendacion[],
        ventas: (ped.data ?? []).reduce((s, p) => s + Number(p.total), 0), pedidos: (ped.data ?? []).length,
      };
    },
  );
  const [insumoPrecio, setInsumoPrecio] = useState("INS-01");
  const [nuevoPrecio, setNuevoPrecio] = useState("56");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!datos) return <p className="text-stone-500">…</p>;
  const alertas = datos.inventario.filter((i) => i.en_alerta);
  const nombre = (id: string) => datos.inventario.find((i) => i.insumo_id === id);

  async function ejecutar(clave: string, fn: () => Promise<{ ok: boolean; error?: string }>) {
    setOcupado(clave); setError(null);
    const r = await fn();
    if (!r.ok) { setError(r.error ?? "Error"); playSound("error"); }
    else playSound(clave === "precio" ? "priceUpdate" : clave === "reset" ? "resetDemo" : clave.startsWith("rev") ? "aiApprove" : "orderConfirm");
    setOcupado(null); recargar();
  }

  return (
    <div className="space-y-5">
      {error && <div className="rounded-xl bg-red-50 text-red-800 p-3 text-sm">{error}</div>}

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-stone-200 p-4">
          <div className="text-sm text-stone-500">{t("admin.ventas")}</div>
          <div className="text-3xl font-bold">{bs(datos.ventas)}</div>
          <div className="text-sm text-stone-500">{datos.pedidos} {t("admin.pedidos")}</div>
        </div>
        <div className={`sm:col-span-2 rounded-2xl border p-4 ${alertas.length ? "bg-red-50 border-red-200" : "bg-white border-stone-200"}`}>
          <div className="text-sm text-stone-500">{t("admin.alertas")}</div>
          {alertas.length === 0 ? <div className="text-green-700 font-semibold mt-1">✓ {t("admin.sinAlertas")}</div> : (
            <ul className="mt-1 space-y-1">
              {alertas.map((a) => (
                <li key={a.insumo_id} className="text-red-800 font-semibold">
                  ⚠️ {a.nombre}: {Number(a.stock)} {a.unidad} <span className="font-normal">({t("admin.minimo")} {Number(a.stock_minimo)})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section className="rounded-2xl bg-white border border-stone-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-lg">🤖 {t("reco.titulo")}</h2>
          <button disabled={!!ocupado || !alertas.length}
            onClick={() => ejecutar("reco", () => pedirRecomendaciones(idioma))}
            className="rounded-xl bg-amber-600 text-white font-semibold px-4 py-2 disabled:opacity-40">
            {ocupado === "reco" ? t("reco.generando") : t("reco.generar")}
          </button>
        </div>
        <p className="text-xs text-stone-500 mt-1">{t("reco.revision")}</p>
        {!alertas.length && !datos.recos.length && <p className="text-sm text-stone-400 mt-3">{t("reco.sinAlertas")}</p>}
        <div className="grid md:grid-cols-2 gap-3 mt-3">
          {datos.recos.map((r) => {
            const ins = nombre(r.insumo_id);
            return (
              <article key={r.id} className="rounded-xl border border-stone-200 p-3">
                <div className="font-semibold">{ins?.nombre ?? r.insumo_id}</div>
                <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                  <div className="rounded-lg bg-stone-100 p-2">
                    <div className="text-xs text-stone-500">{t("reco.regla")}</div>
                    <div className="text-xl font-bold">{Number(r.cantidad_regla)} {ins?.unidad}</div>
                    <div className="text-xs text-stone-500">{t("reco.reglaDesc")}</div>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-2">
                    <div className="text-xs text-amber-800">{t("reco.ia")}</div>
                    {r.cantidad_ia != null ? (
                      <>
                        <div className="text-xl font-bold text-amber-900">{Number(r.cantidad_ia)} {ins?.unidad}</div>
                        <div className="text-xs text-amber-800">{t("reco.urgencia")}: {r.urgencia}</div>
                      </>
                    ) : <div className="text-xs text-red-700 mt-1">{t("reco.iaNoDisponible")}<br />{r.error_ia}</div>}
                  </div>
                </div>
                {r.justificacion_ia && <p className="text-sm text-stone-700 mt-2">{r.justificacion_ia}</p>}
                <div className="flex items-center gap-2 mt-3">
                  {r.estado === "pendiente" ? (
                    <>
                      <button onClick={() => ejecutar("rev" + r.id, () => revisarRecomendacion(r.id, "aprobada"))}
                        className="rounded-lg bg-green-700 text-white px-3 py-1.5 text-sm font-semibold">{t("reco.aprobar")}</button>
                      <button onClick={() => ejecutar("rev" + r.id, () => revisarRecomendacion(r.id, "rechazada"))}
                        className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm">{t("reco.rechazar")}</button>
                    </>
                  ) : (
                    <span className={`text-sm font-semibold ${r.estado === "aprobada" ? "text-green-700" : "text-stone-500"}`}>
                      {r.estado === "aprobada" ? `✓ ${t("reco.aprobada")}` : `✗ ${t("reco.rechazada")}`}
                    </span>
                  )}
                  <span className="ml-auto text-xs text-stone-400">{r.modelo}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-stone-200 p-4 overflow-x-auto">
        <h2 className="font-bold text-lg">{t("admin.costos")}</h2>
        <table className="w-full text-sm mt-2">
          <thead className="text-left text-stone-500">
            <tr><th className="py-1">{t("admin.producto")}</th><th>{t("admin.precioVenta")}</th><th>{t("admin.costoBase")}</th>
              <th>{t("admin.costoActual")}</th><th>{t("admin.margenBase")}</th><th>{t("admin.margenActual")}</th></tr>
          </thead>
          <tbody>
            {datos.costos.map((c) => {
              const baja = Number(c.margen_actual) < Number(c.margen_base);
              return (
                <tr key={c.producto_id} className="border-t border-stone-100">
                  <td className="py-1.5">{c.nombre}</td><td>{bs(c.precio_venta)}</td><td>{bs(c.costo_base)}</td>
                  <td className={baja ? "text-red-700 font-semibold" : ""}>{bs(c.costo_actual)}</td>
                  <td>{Number(c.margen_base).toFixed(1)}%</td>
                  <td className={baja ? "text-red-700 font-bold" : ""}>
                    {Number(c.margen_actual).toFixed(1)}% {baja && `▼ ${(Number(c.margen_base) - Number(c.margen_actual)).toFixed(1)} pts`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="grid lg:grid-cols-[1fr_340px] gap-5">
        <section className="rounded-2xl bg-white border border-stone-200 p-4 overflow-x-auto">
          <h2 className="font-bold text-lg">{t("admin.inventario")}</h2>
          <table className="w-full text-sm mt-2">
            <thead className="text-left text-stone-500">
              <tr><th className="py-1">{t("admin.insumo")}</th><th>{t("admin.stock")}</th><th>{t("admin.minimo")}</th><th>{t("admin.precio")}</th></tr>
            </thead>
            <tbody>
              {datos.inventario.map((i) => (
                <tr key={i.insumo_id} className={`border-t border-stone-100 ${i.en_alerta ? "bg-red-50 text-red-800 font-semibold" : ""}`}>
                  <td className="py-1.5">{i.insumo_id} · {i.nombre}</td>
                  <td>{Number(i.stock)} {i.unidad}</td><td>{Number(i.stock_minimo)}</td>
                  <td>{bs(precioComercial(i))}/{unidadComercial(i.unidad)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl bg-white border border-stone-200 p-4">
            <h2 className="font-bold">{t("admin.actualizarPrecio")}</h2>
            <select value={insumoPrecio} onChange={(e) => setInsumoPrecio(e.target.value)}
              className="w-full mt-2 rounded-lg border border-stone-300 px-2 py-2 text-sm">
              {datos.inventario.map((i) => <option key={i.insumo_id} value={i.insumo_id}>{i.insumo_id} · {i.nombre} ({i.proveedor_id})</option>)}
            </select>
            <label className="block text-xs text-stone-500 mt-2">{t("admin.nuevoPrecio")}</label>
            <input type="number" step="0.01" value={nuevoPrecio} onChange={(e) => setNuevoPrecio(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-2 py-2" />
            <button disabled={!!ocupado}
              onClick={() => ejecutar("precio", () => actualizarPrecio(insumoPrecio, Number(nuevoPrecio), nombre(insumoPrecio)?.unidad ?? "g"))}
              className="w-full mt-3 rounded-xl bg-stone-900 text-white font-semibold py-2 disabled:opacity-40">{t("admin.guardar")}</button>
          </section>
          <button disabled={!!ocupado}
            onClick={() => confirm(t("admin.reiniciarConfirmar")) && ejecutar("reset", reiniciarDemo)}
            className="w-full rounded-xl border border-red-300 text-red-700 py-2 text-sm font-semibold">↺ {t("admin.reiniciar")}</button>
        </div>
      </div>
    </div>
  );
}
