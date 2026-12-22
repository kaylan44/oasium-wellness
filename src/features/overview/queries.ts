import "server-only";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";

const overviewSchema = z.object({
  bookings_today: z.number(),
  bookings_upcoming: z.number(),
  occupancy_percent: z.number(),
  revenue_30_days_cents: z.number(),
  new_retreat_requests: z.number(),
});

export async function getOverview() {
  const { data, error } = await createServerClient().rpc("admin_overview");
  if (error) throw new Error(`admin_overview failed: ${error.message}`);
  return overviewSchema.parse(data);
}
