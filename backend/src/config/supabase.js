const { createClient } = require("@supabase/supabase-js");
const { env } = require("./env");

const supabase =
  env.supabaseUrl && env.supabaseKey
    ? createClient(env.supabaseUrl, env.supabaseKey)
    : null;

function getSupabase() {
  if (!supabase) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Setel SUPABASE_URL dan SUPABASE_KEY.",
    );
  }
  return supabase;
}

module.exports = { getSupabase };
