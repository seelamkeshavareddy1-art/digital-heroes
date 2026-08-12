const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl) {
  throw new Error("SUPABASE_URL is missing in .env");
}

if (!supabaseSecretKey) {
  throw new Error("SUPABASE_SECRET_KEY is missing in .env");
}

console.log("Supabase URL:", supabaseUrl);
console.log(
  "Supabase key:",
  supabaseSecretKey.substring(0, 10) + "..."
);

const supabase = createClient(
  supabaseUrl,
  supabaseSecretKey
);

module.exports = supabase;