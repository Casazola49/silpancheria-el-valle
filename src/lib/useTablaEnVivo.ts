"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseNavegador } from "./supabase";

/**
 * Carga datos con `cargar` y vuelve a cargar cada vez que cambia alguna de las `tablas`
 * (Supabase Realtime). Respaldo: sondeo cada 5 s por si el WebSocket se cae.
 */
export function useTablaEnVivo<T>(tablas: string[], cargar: (db: ReturnType<typeof supabaseNavegador>) => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const db = useRef(supabaseNavegador());
  const cargarRef = useRef(cargar);
  cargarRef.current = cargar;

  const recargar = useCallback(async () => {
    try { setDatos(await cargarRef.current(db.current)); } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    recargar();
    const canal = db.current.channel("cambios-" + tablas.join("-"));
    for (const t of tablas) canal.on("postgres_changes", { event: "*", schema: "public", table: t }, recargar);
    canal.subscribe();
    const sondeo = setInterval(recargar, 5000);
    return () => { clearInterval(sondeo); db.current.removeChannel(canal); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recargar, tablas.join(",")]);

  return { datos, recargar };
}
