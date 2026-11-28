"use client";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import es from "./es.json";
import en from "./en.json";

export type Idioma = "es" | "en";
type Clave = keyof typeof es | (string & {});
const diccionarios: Record<Idioma, Record<string, string>> = { es, en };

const STORAGE_KEY = "idioma";
const listeners = new Set<() => void>();
let idiomaEnMemoria: Idioma | null = null;

function leerIdiomaCliente(): Idioma {
  try {
    const guardado = window.localStorage.getItem(STORAGE_KEY);
    if (guardado === "en" || guardado === "es") return guardado;
  } catch {
    // Ignorar errores de almacenamiento (modo privado / permisos)
  }
  return idiomaEnMemoria ?? "es";
}

function leerIdiomaServidor(): Idioma {
  return "es";
}

function suscribirIdioma(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      idiomaEnMemoria = null;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function guardarIdioma(nuevo: Idioma) {
  idiomaEnMemoria = nuevo;
  try {
    window.localStorage.setItem(STORAGE_KEY, nuevo);
  } catch {
    // Ignorar errores de almacenamiento (modo privado / permisos)
  }
  for (const listener of listeners) listener();
}

const Ctx = createContext<{ idioma: Idioma; setIdioma: (i: Idioma) => void; t: (k: Clave, vars?: Record<string, string | number>) => string }>(
  { idioma: "es", setIdioma: () => {}, t: (k) => k },
);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const idioma = useSyncExternalStore(suscribirIdioma, leerIdiomaCliente, leerIdiomaServidor);
  const setIdioma = useCallback((i: Idioma) => {
    guardarIdioma(i);
  }, []);
  const t = useCallback(
    (k: Clave, vars?: Record<string, string | number>) =>
      Object.entries(vars ?? {}).reduce((s, [n, v]) => s.replace(`{${n}}`, String(v)), diccionarios[idioma][k] ?? k),
    [idioma],
  );
  const valor = useMemo(() => ({ idioma, setIdioma, t }), [idioma, setIdioma, t]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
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
