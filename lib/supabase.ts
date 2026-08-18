/* ==========================================================================
   Starea Mea — Conectare Supabase
   ========================================================================== */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

function initSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("[Starea Mea] Supabase nu este configurat. Folosește demo-mode.");
    return null;
  }
  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (e) {
    console.error("[Starea Mea] Eroare la inițializarea Supabase:", e);
    return null;
  }
}

export const supabase = initSupabase();

/** Helper: returnează `null` graceful dacă Supabase nu e configurat (dev / demo) */
export function esteConfigurat(): boolean {
  return !!(supabaseUrl && supabaseAnonKey);
}

/** Tipuri ce pot lipsi în dev fără să strică compilarea */
export type SupabaseClient = NonNullable<ReturnType<typeof initSupabase>> | null;
