import "server-only";
import { createClient } from "@supabase/supabase-js";

export class MissingConfigError extends Error {}

/**
 * Database client with full access. Server only: the secret key bypasses RLS,
 * and nothing in this project is readable with a publishable key.
 */
export function createServerClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new MissingConfigError("SUPABASE_URL or SUPABASE_SECRET_KEY is missing");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
