import { createClient } from "@supabase/supabase-js";

export default async function teardown() {
  process.loadEnvFile(".env.local");
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const { error } = await db.rpc("reset_demo");
  if (error) throw new Error(`Demo reset failed: ${error.message}`);
}
