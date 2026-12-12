const port = Number(process.env.PORT) || 3000;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "SUPABASE_URL atau SUPABASE_KEY belum disetel. Endpoint database akan gagal.",
  );
}

module.exports = {
  env: {
    port,
    supabaseUrl,
    supabaseKey,
  },
};
