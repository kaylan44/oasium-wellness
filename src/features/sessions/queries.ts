import "server-only";
import { z } from "zod";
import { startsDuring, type TimeOfDay } from "@/features/search/params";
import { addDays, studioDay } from "@/lib/format";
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
  /** Studio calendar day. */
  date?: string;
  /** How many days from that date, one by default. */
  days?: number;
  time?: TimeOfDay;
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
    // The time of day is filtered below, so read enough rows to fill the list.
    .limit(options.time ? 200 : options.limit);
  if (options.activity) query = query.eq("activity.slug", options.activity);
  if (options.staff) query = query.eq("staff.slug", options.staff);
  if (options.date) {
    query = query
      .gte("starts_at", `${options.date}T00:00:00+08:00`)
      .lt("starts_at", `${addDays(options.date, options.days ?? 1)}T00:00:00+08:00`);
  }
  if (options.onlyOpen) query = query.gt("remaining", 0);

  const { data, error } = await query;
  if (error) throw new Error(`Loading sessions failed: ${error.message}`);
  return z
    .array(session)
    .parse(data)
    .filter((item) => startsDuring(item.starts_at, options.time))
    .slice(0, options.limit);
}

/** One class, or null when it does not exist or can no longer be booked. */
export async function getBookableSession(id: string): Promise<UpcomingSession | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const { data, error } = await createServerClient()
    .from("class_session_overview")
    .select(
      `id, starts_at, ends_at, price_cents, remaining,
       activity:activities!inner(slug, name, active), staff:staff_profiles!inner(slug, name)`,
    )
    .eq("id", id)
    .eq("status", "scheduled")
    .eq("activity.active", true)
    .gt("starts_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error(`Loading the class failed: ${error.message}`);
  return data ? session.parse(data) : null;
}

const slotRows = z.array(z.object({ starts_at: z.string() }));
export type DayAvailability = { date: string; slots: string[] };

/** Free start times of an individual session, for each day of a period. */
export async function getAvailability(options: {
  activity: string;
  staff?: string;
  from: string;
  days: number;
}): Promise<DayAvailability[]> {
  const db = createServerClient();
  const [activity, staff] = await Promise.all([
    db.from("activities").select("id").eq("slug", options.activity).maybeSingle(),
    options.staff ? db.from("staff_profiles").select("id").eq("slug", options.staff).maybeSingle() : null,
  ]);
  const failure = activity.error ?? staff?.error;
  if (failure) throw new Error(`Loading availability failed: ${failure.message}`);
  const dates = Array.from({ length: options.days }, (_, offset) => addDays(options.from, offset));
  if (!activity.data || (options.staff && !staff?.data)) return dates.map((date) => ({ date, slots: [] }));

  const activityId = activity.data.id;
  return Promise.all(
    dates.map(async (date) => {
      const { data, error } = await db.rpc("available_slots", {
        p_activity_id: activityId,
        p_date: date,
        p_staff_id: staff?.data?.id ?? null,
      });
      if (error) throw new Error(`Loading availability failed: ${error.message}`);
      return { date, slots: slotRows.parse(data).map((slot) => new Date(slot.starts_at).toISOString()) };
    }),
  );
}

/** The next days with free times, for activity pages. */
export async function getNextAvailability(activity: string) {
  const week = await getAvailability({ activity, from: studioDay(new Date()), days: 7 });
  return week.filter((day) => day.slots.length > 0).slice(0, 3);
}
