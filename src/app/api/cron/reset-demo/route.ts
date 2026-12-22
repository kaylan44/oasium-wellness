import { revalidateTag } from "next/cache";
import { CATALOGUE_TAG } from "@/features/catalogue/queries";
import { isAuthorizedCron } from "@/lib/cron";
import { createServerClient } from "@/lib/supabase/server";

/** Called every night by Vercel Cron (see vercel.json). Restores the demo data. */
export async function GET(request: Request) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { error } = await createServerClient().rpc("reset_demo");
  if (error) {
    console.error("Demo reset failed", error);
    return Response.json({ error: "Reset failed" }, { status: 500 });
  }
  revalidateTag(CATALOGUE_TAG, { expire: 0 });
  return Response.json({ ok: true });
}
