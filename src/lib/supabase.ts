import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;

/** Cliente del navegador: clave publicable, solo lectura (RLS) + Realtime. */
export function supabaseNavegador() {
  return createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}

/** Cliente del servidor: clave secreta. Solo se usa en Server Actions. */
export function supabaseServidor() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("Falta SUPABASE_SECRET_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}
