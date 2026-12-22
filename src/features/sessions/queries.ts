import "server-only";
import { z } from "zod";
import { studioDay } from "@/lib/format";
import { createServerClient } from "@/lib/supabase/server";

const link = z.object({ slug: z.string(), name: z.string() });
const session = z.object({
  id: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  price_cents: z.number(),
  remaining: z.number(),
  activity: link,
  staff: link,
});
export type UpcomingSession = z.infer<typeof session>;

/** Next scheduled classes. Never cached: places change with every booking. */
export async function getUpcomingSessions(options: {
  limit: number;
  activity?: string;
  staff?: string;
  onlyOpen?: boolean;
}): Promise<UpcomingSession[]> {
  let query = createServerClient()
    .from("class_session_overview")
    .select(
      `id, starts_at, ends_at, price_cents, remaining,
       activity:activities!inner(slug, name, active), staff:staff_profiles!inner(slug, name)`,
    )
    .eq("status", "scheduled")
    .eq("activity.active", true)
    .gt("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(options.limit);
  if (options.activity) query = query.eq("activity.slug", options.activity);
  if (options.staff) query = query.eq("staff.slug", options.staff);
  if (options.onlyOpen) query = query.gt("remaining", 0);

  const { data, error } = await query;
  if (error) throw new Error(`Loading sessions failed: ${error.message}`);
  return z.array(session).parse(data);
}

const slotRows = z.array(z.object({ starts_at: z.string() }));

/** The next days with free times for an individual session. */
export async function getNextAvailability(activitySlug: string, days = 3) {
  const db = createServerClient();
  const { data: activity } = await db.from("activities").select("id").eq("slug", activitySlug).maybeSingle();
  if (!activity) return [];

  const now = new Date();
  const results = await Promise.all(
    Array.from({ length: 7 }, async (_, offset) => {
      const { data, error } = await db.rpc("available_slots", {
        p_activity_id: activity.id,
        p_date: studioDay(now, offset),
      });
      if (error) throw new Error(`Loading availability failed: ${error.message}`);
      return slotRows.parse(data).map((slot) => slot.starts_at);
    }),
  );
  return results.filter((slots) => slots.length > 0).slice(0, days);
}
