"use client";
import { createContext, useContext, useEffect, useState } from "react";
import es from "./es.json";
import en from "./en.json";

export type Idioma = "es" | "en";
type Clave = keyof typeof es | (string & {});
const diccionarios: Record<Idioma, Record<string, string>> = { es, en };

const Ctx = createContext<{ idioma: Idioma; setIdioma: (i: Idioma) => void; t: (k: Clave, vars?: Record<string, string | number>) => string }>(
  { idioma: "es", setIdioma: () => {}, t: (k) => k },
);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [idioma, setIdiomaState] = useState<Idioma>("es");
  useEffect(() => {
    const guardado = localStorage.getItem("idioma");
    if (guardado === "en" || guardado === "es") setIdiomaState(guardado);
  }, []);
  const setIdioma = (i: Idioma) => { localStorage.setItem("idioma", i); setIdiomaState(i); };
  const t = (k: Clave, vars?: Record<string, string | number>) =>
    Object.entries(vars ?? {}).reduce((s, [n, v]) => s.replace(`{${n}}`, String(v)), diccionarios[idioma][k] ?? k);
  return <Ctx.Provider value={{ idioma, setIdioma, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

export function SelectorIdioma() {
  const { idioma, setIdioma } = useI18n();
  return (
    <div className="flex rounded-lg border border-stone-300 text-xs font-semibold overflow-hidden">
      {(["es", "en"] as const).map((i) => (
        <button key={i} onClick={() => setIdioma(i)}
          className={`px-2.5 py-1 ${idioma === i ? "bg-stone-900 text-white" : "bg-white text-stone-600"}`}>
          {i.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
