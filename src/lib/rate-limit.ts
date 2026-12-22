import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createServerClient } from "@/lib/supabase/server";

const HOUR = 3600;

/** False once this visitor, or the whole demo, has written too much. Stores no IP address, only a keyed hash. */
export async function allowWrite(action: string) {
  const forwarded = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const visitor = createHmac("sha256", process.env.CRON_SECRET ?? "development")
    .update(forwarded)
    .digest("hex")
    .slice(0, 24);
  const db = createServerClient();
  for (const [bucket, limit, window] of [
    [`${action}:${visitor}`, 20, HOUR],
    [`${action}:all`, 400, 24 * HOUR],
  ] as const) {
    const { data, error } = await db.rpc("consume_quota", {
      p_bucket: bucket,
      p_limit: limit,
      p_window_seconds: window,
    });
    if (error) throw new Error(`Rate limit check failed: ${error.message}`);
    if (!data) return false;
  }
  return true;
}
