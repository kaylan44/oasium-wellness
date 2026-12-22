import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";

/** Tag of everything here. Revalidated when the admin edits it or the demo resets. */
export const CATALOGUE_TAG = "catalogue";

const link = z.object({ slug: z.string(), name: z.string(), active: z.boolean() });
const category = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  image: z.string().nullable(),
});
const activity = z.object({
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  format: z.enum(["group", "individual"]),
  level: z.string().nullable(),
  duration_minutes: z.number(),
  price_cents: z.number(),
  capacity: z.number().nullable(),
  sort_order: z.number(),
  category: z.object({ slug: z.string(), name: z.string(), sort_order: z.number() }),
  staff: z.array(link.extend({ role: z.string() })),
});
const staffMember = z.object({
  slug: z.string(),
  name: z.string(),
  role: z.string(),
  bio: z.string(),
  specialties: z.array(z.string()),
  certifications: z.array(z.string()),
  languages: z.array(z.string()),
  activities: z.array(link),
});
const retreat = z.object({
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  duration_days: z.number(),
  price_cents: z.number(),
  group_size: z.number(),
  program: z.array(z.object({ title: z.string(), description: z.string() })),
  sessions: z.array(z.object({ starts_on: z.string(), ends_on: z.string(), status: z.string() })),
  activities: z.array(link),
  staff: z.array(link.extend({ role: z.string() })),
});

export type Category = z.infer<typeof category>;
export type Activity = z.infer<typeof activity>;
export type StaffMember = z.infer<typeof staffMember>;
export type Retreat = z.infer<typeof retreat>;

type Result = PromiseLike<{ data: unknown; error: { message: string } | null }>;

async function load<T>(name: string, schema: z.ZodType<T>, query: Result): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(`Loading ${name} failed: ${error.message}`);
  return schema.parse(data);
}

const onlyActive = <T extends { active: boolean }>(items: T[]) => items.filter((item) => item.active);

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  return load(
    "categories",
    z.array(category),
    createServerClient()
      .from("activity_categories")
      .select("slug, name, description, image")
      .order("sort_order"),
  );
}

export async function getActivities() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await load(
    "activities",
    z.array(activity),
    createServerClient()
      .from("activities")
      .select(
        `slug, name, summary, description, image, format, level, duration_minutes, price_cents, capacity,
         sort_order, category:activity_categories(slug, name, sort_order),
         staff:staff_profiles!staff_activities(slug, name, role, active)`,
      )
      .eq("active", true),
  );
  return rows
    .map((row) => ({ ...row, staff: onlyActive(row.staff) }))
    .sort((a, b) => a.category.sort_order - b.category.sort_order || a.sort_order - b.sort_order);
}

/** Public columns only: no availability, time off or internal data. */
export async function getStaff() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await load(
    "staff",
    z.array(staffMember),
    createServerClient()
      .from("staff_profiles")
      .select(
        `slug, name, role, bio, specialties, certifications, languages,
         activities!staff_activities(slug, name, active)`,
      )
      .eq("active", true)
      .order("sort_order"),
  );
  return rows.map((row) => ({ ...row, activities: onlyActive(row.activities) }));
}

export async function getRetreats() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const rows = await load(
    "retreats",
    z.array(retreat),
    createServerClient()
      .from("retreat_programs")
      .select(
        `slug, name, summary, description, image, duration_days, price_cents, group_size, program,
         sessions:retreat_sessions(starts_on, ends_on, status),
         activities!retreat_activities(slug, name, active),
         staff:staff_profiles!retreat_staff(slug, name, role, active)`,
      )
      .eq("active", true)
      .order("sort_order"),
  );
  const today = new Date().toISOString().slice(0, 10);
  return rows.map((row) => ({
    ...row,
    activities: onlyActive(row.activities),
    staff: onlyActive(row.staff),
    sessions: row.sessions
      .filter((s) => s.status === "scheduled" && s.starts_on > today)
      .sort((a, b) => a.starts_on.localeCompare(b.starts_on)),
  }));
}

const studio = z.object({
  name: z.string(),
  address: z.string(),
  phone: z.string(),
  email: z.string(),
  lead_time_minutes: z.number(),
  horizon_days: z.number(),
  buffer_minutes: z.number(),
  cancellation_policy: z.string(),
});
const openingDay = z.object({ weekday: z.number(), opens: z.string(), closes: z.string() });

/** Studio details, booking rules and opening hours, as set in the admin. */
export async function getStudio() {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOGUE_TAG);
  const db = createServerClient();
  const [settings, hours] = await Promise.all([
    load("the studio", studio, db.from("studio_settings").select("*").single()),
    load("opening hours", z.array(openingDay), db.from("opening_hours").select("*").order("weekday")),
  ]);
  return { ...settings, hours };
}
