import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // Same fail-fast behavior as the old auth.js guard against a missing
  // config.js, just via Vite env vars instead of a git-ignored script tag.
  throw new Error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example " +
      "to .env.local and fill in your Supabase project's URL/anon key."
  );
}

export const supabase = createClient(url, anonKey);
