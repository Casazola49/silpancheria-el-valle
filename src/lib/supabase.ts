import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;

let clienteNavegador: SupabaseClient | null = null;

/** Cliente del navegador: clave publicable, solo lectura (RLS) + Realtime (singleton en navegador). */
export function supabaseNavegador(): SupabaseClient {
  if (typeof window === "undefined") {
    return createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false },
    });
  }
  if (!clienteNavegador) {
    clienteNavegador = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  }
  return clienteNavegador;
}

/** Cliente del servidor: clave secreta. Solo se usa en Server Actions. */
export function supabaseServidor() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("Falta SUPABASE_SECRET_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}
