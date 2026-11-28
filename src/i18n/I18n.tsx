"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { playSound } from "@/lib/sound";
import es from "./es.json";
import en from "./en.json";

export type Idioma = "es" | "en";
type Clave = keyof typeof es | (string & {});
const diccionarios: Record<Idioma, Record<string, string>> = { es, en };

export type ScopedDictionary<K extends string> = {
  es: Record<K, string>;
  en: Record<K, string>;
};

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

function interpolar(plantilla: string, vars?: Record<string, string | number>): string {
  if (!vars) return plantilla;
  return Object.entries(vars).reduce(
    (s, [n, v]) => s.replaceAll(`{${n}}`, String(v)),
    plantilla,
  );
}

const Ctx = createContext<{
  idioma: Idioma;
  setIdioma: (i: Idioma) => void;
  t: (k: Clave, vars?: Record<string, string | number>) => string;
}>({ idioma: "es", setIdioma: () => {}, t: (k) => k });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const idioma = useSyncExternalStore(suscribirIdioma, leerIdiomaCliente, leerIdiomaServidor);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = idioma;
    }
  }, [idioma]);

  const setIdioma = useCallback((i: Idioma) => {
    guardarIdioma(i);
  }, []);

  const t = useCallback(
    (k: Clave, vars?: Record<string, string | number>) =>
      interpolar(diccionarios[idioma][k] ?? k, vars),
    [idioma],
  );

  const valor = useMemo(() => ({ idioma, setIdioma, t }), [idioma, setIdioma, t]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

/**
 * Route-scoped i18n helper so feature pages (Mesero, Cocina, Admin) can define
 * their own ES/EN dictionaries without editing global es.json / en.json.
 */
export function useScopedI18n<K extends string>(dict: ScopedDictionary<K>): {
  idioma: Idioma;
  t: (key: K, vars?: Record<string, string | number>) => string;
} {
  const { idioma } = useI18n();
  const t = useCallback(
    (key: K, vars?: Record<string, string | number>) => {
      const table = dict[idioma] ?? dict.es;
      const fallback = dict.es[key] ?? key;
      return interpolar(table[key] ?? fallback, vars);
    },
    [dict, idioma],
  );

  return useMemo(() => ({ idioma, t }), [idioma, t]);
}

export function SelectorIdioma({ className = "" }: { className?: string }) {
  const { idioma, setIdioma, t } = useI18n();

  function handleSelect(next: Idioma) {
    if (next === idioma) return;
    setIdioma(next);
    playSound("filterSwitch");
  }

  return (
    <div
      role="group"
      aria-label={t("nav.idioma")}
      className={`inline-flex items-center rounded-xl border border-border-warm bg-surface-warm/90 p-0.5 text-xs font-semibold shadow-2xs ${className}`}
    >
      {(["es", "en"] as const).map((i) => {
        const active = idioma === i;
        return (
          <button
            key={i}
            type="button"
            onClick={() => handleSelect(i)}
            aria-pressed={active}
            className={`min-h-8 min-w-9 rounded-lg px-2.5 transition-all active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-1 ${
              active
                ? "bg-ink text-canvas shadow-xs"
                : "text-ink-muted hover:text-ink hover:bg-surface/60"
            }`}
          >
            {i.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
