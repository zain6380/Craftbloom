import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? "";
const hasAnySupabaseValue = Boolean(supabaseUrl || supabaseAnonKey);

let validUrl = false;
try {
  const parsedUrl = new URL(supabaseUrl);
  validUrl = parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:";
} catch {
  validUrl = false;
}

export const supabaseConfigurationError = hasAnySupabaseValue
  ? !supabaseUrl || !supabaseAnonKey || !validUrl
    ? "Supabase configuration is incomplete or invalid. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    : null
  : null;

export const supabase =
  hasAnySupabaseValue && !supabaseConfigurationError
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          autoRefreshToken: true,
          detectSessionInUrl: true,
          persistSession: true,
        },
      })
    : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error(
      supabaseConfigurationError ??
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }

  return supabase;
}
