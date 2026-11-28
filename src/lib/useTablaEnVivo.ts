"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseNavegador } from "./supabase";

let canalSeq = 0;

/**
 * Carga datos con `cargar` y vuelve a cargar cada vez que cambia alguna de las `tablas`
 * (Supabase Realtime). Respaldo: sondeo cada 5 s por si el WebSocket se cae.
 */
export function useTablaEnVivo<T>(tablas: string[], cargar: (db: ReturnType<typeof supabaseNavegador>) => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const cargarRef = useRef(cargar);

  useEffect(() => {
    cargarRef.current = cargar;
  }, [cargar]);

  const recargar = useCallback(async () => {
    try {
      setDatos(await cargarRef.current(supabaseNavegador()));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const tablasKey = tablas.join(",");

  useEffect(() => {
    const db = supabaseNavegador();
    const listaTablas = tablasKey ? tablasKey.split(",") : [];
    void recargar();
    const canal = db.channel(`cambios-${listaTablas.join("-")}-${++canalSeq}`);
    for (const t of listaTablas) {
      canal.on("postgres_changes", { event: "*", schema: "public", table: t }, recargar);
    }
    canal.subscribe();
    const sondeo = setInterval(recargar, 5000);
    return () => {
      clearInterval(sondeo);
      db.removeChannel(canal);
    };
  }, [recargar, tablasKey]);

  return { datos, recargar };
}
