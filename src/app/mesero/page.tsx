"use client";
import { useState } from "react";
import { confirmarPedido } from "@/app/acciones";
import { useI18n } from "@/i18n/I18n";
import { useTablaEnVivo } from "@/lib/useTablaEnVivo";
import type { Alerta, Modalidad, Producto } from "@/lib/tipos";
import { getMenuItemAsset } from "@/lib/assets";
import { playCategoryAddSound, playSound } from "@/lib/sound";

const SABORES_SODA = ["Coca Cola", "Coca Cola Zero", "Fanta Naranja", "Fanta Papaya", "Sprite"];

const bs = (n: number) => `Bs ${n.toFixed(2)}`;

export default function Mesero() {
  const { t } = useI18n();
  const { datos: productos } = useTablaEnVivo<Producto[]>(["productos"], async (db) => {
    const { data } = await db.from("productos").select("*").order("id");
    return (data ?? []) as Producto[];
  });
  const [carrito, setCarrito] = useState<Record<string, number>>({});
  const [notas, setNotas] = useState<Record<string, string>>({});
  const [modalidad, setModalidad] = useState<Modalidad>("Mesa");
  const [mesa, setMesa] = useState(1);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string; alertas?: Alerta[] } | null>(null);

  const cambiar = (id: string, d: number) =>
    setCarrito((c) => { const n = Math.max(0, (c[id] ?? 0) + d); const x = { ...c, [id]: n }; if (!n) delete x[id]; return x; });

  const lineas = Object.entries(carrito).map(([producto_id, cantidad]) => ({ producto_id, cantidad, nota: notas[producto_id] }));
  const porId = Object.fromEntries((productos ?? []).map((p) => [p.id, p]));
  const total = lineas.reduce((s, l) => s + (porId[l.producto_id]?.precio_venta ?? 0) * l.cantidad, 0);
  const envases = modalidad === "Para llevar"
    ? lineas.filter((l) => porId[l.producto_id]?.area === "Cocina").reduce((s, l) => s + l.cantidad, 0) : 0;

  async function confirmar() {
    setEnviando(true); setAviso(null);
    const r = await confirmarPedido(modalidad, modalidad === "Mesa" ? mesa : null, lineas);
    setEnviando(false);
    if (r.ok) {
      setAviso({ tipo: "ok", texto: t("mesero.confirmado", { n: r.data.numero }), alertas: r.data.alertas });
      setCarrito({}); setNotas({});
      playSound(r.data.alertas.length ? "warning" : "orderConfirm");
    } else { setAviso({ tipo: "error", texto: r.error }); playSound("error"); }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-4">
      <section>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {(productos ?? []).map((p) => (
            <button key={p.id} onClick={() => { cambiar(p.id, 1); playCategoryAddSound(p.categoria); }}
              className="relative text-left rounded-2xl bg-white border border-stone-200 p-4 active:scale-[0.98] hover:border-amber-400 transition">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={getMenuItemAsset(p).src} alt={p.nombre} className="w-full aspect-[4/3] object-cover rounded-xl mb-2 bg-stone-100" />
              <div className="text-xs font-medium text-stone-500">{p.id} · {t(`area.${p.area}`)}</div>
              <div className="font-semibold leading-tight mt-1">{p.nombre}</div>
              <div className="mt-2 text-amber-700 font-bold">{bs(Number(p.precio_venta))}</div>
              {carrito[p.id] ? (
                <span className="absolute top-2 right-2 bg-amber-600 text-white text-sm font-bold rounded-full w-7 h-7 grid place-items-center">{carrito[p.id]}</span>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      <aside className="rounded-2xl bg-white border border-stone-200 p-4 h-fit lg:sticky lg:top-18">
        <div className="text-sm font-semibold text-stone-500">{t("mesero.modalidad")}</div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {(["Mesa", "Para llevar"] as const).map((m) => (
            <button key={m} onClick={() => { setModalidad(m); playSound(m === "Mesa" ? "toggleDineIn" : "toggleTakeaway"); }}
              className={`rounded-xl py-2 font-semibold border ${modalidad === m ? "bg-stone-900 text-white border-stone-900" : "border-stone-300"}`}>
              {m === "Mesa" ? t("mesero.mesa") : t("mesero.llevar")}
            </button>
          ))}
        </div>
        {modalidad === "Mesa" && (
          <label className="flex items-center gap-2 mt-3 text-sm">
            {t("mesero.numeroMesa")}
            <input type="number" min={1} value={mesa} onChange={(e) => setMesa(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-lg border border-stone-300 px-2 py-1" />
          </label>
        )}

        <div className="mt-4 text-sm font-semibold text-stone-500">{t("mesero.pedido")}</div>
        {lineas.length === 0 ? <p className="text-sm text-stone-400 mt-2">{t("mesero.vacio")}</p> : (
          <ul className="mt-2 divide-y divide-stone-100">
            {lineas.map((l) => (
              <li key={l.producto_id} className="py-2">
                <div className="flex items-center gap-2">
                  <span className="flex-1 text-sm">{porId[l.producto_id]?.nombre}</span>
                  <button onClick={() => { cambiar(l.producto_id, -1); playSound("itemDecrement"); }} className="w-7 h-7 rounded-lg bg-stone-100 font-bold">−</button>
                  <span className="w-6 text-center font-semibold">{l.cantidad}</span>
                  <button onClick={() => { cambiar(l.producto_id, 1); playSound("itemIncrement"); }} className="w-7 h-7 rounded-lg bg-stone-100 font-bold">+</button>
                </div>
                {l.producto_id === "PROD-05" && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {SABORES_SODA.map((s) => (
                      <button key={s} onClick={() => setNotas((n) => ({ ...n, [l.producto_id]: n[l.producto_id] ? `${n[l.producto_id]}, ${s}` : s }))}
                        className="text-xs rounded-full border border-stone-300 px-2 py-0.5 hover:bg-amber-50">{s}</button>
                    ))}
                  </div>
                )}
                <input value={notas[l.producto_id] ?? ""} maxLength={200} placeholder={t("mesero.nota")}
                  onChange={(e) => setNotas((n) => ({ ...n, [l.producto_id]: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-2 py-1 text-xs" />
              </li>
            ))}
          </ul>
        )}
        {envases > 0 && <p className="text-xs text-stone-500 mt-1">+ {envases} {t("mesero.envases")}</p>}

        <div className="flex justify-between items-baseline mt-4 border-t border-stone-200 pt-3">
          <span className="font-semibold">{t("mesero.total")}</span>
          <span className="text-2xl font-bold">{bs(total)}</span>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={() => { setCarrito({}); setNotas({}); playSound("itemRemove"); }} className="rounded-xl px-3 py-3 border border-stone-300 text-sm">{t("mesero.limpiar")}</button>
          <button disabled={!lineas.length || enviando} onClick={confirmar}
            className="flex-1 rounded-xl py-3 bg-amber-600 text-white font-bold disabled:opacity-40">
            {enviando ? t("mesero.enviando") : t("mesero.confirmar")}
          </button>
        </div>

        {aviso && (
          <div className={`mt-3 rounded-xl p-3 text-sm ${aviso.tipo === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
            <div className="font-semibold">{aviso.texto}</div>
            {aviso.alertas?.map((a) => (
              <div key={a.insumo_id} className="mt-1 text-red-700">⚠️ {a.nombre}: {Number(a.stock)} {a.unidad} (&lt; {Number(a.stock_minimo)})</div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
