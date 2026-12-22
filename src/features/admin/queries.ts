import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import { addDays, studioDay } from "@/lib/format";
import { createServerClient } from "@/lib/supabase/server";
import { bookingStatuses, requestStatuses, type BookingStatus } from "./schema";
import type { Kind } from "./calendar";

/*
 * Never cached: the admin shows live data. Customers are only read through the
 * *_overview views, which mask what visitors typed.
 */

type Result = PromiseLike<{ data: unknown; error: { message: string } | null }>;

async function read<T>(name: string, schema: z.ZodType<T>, query: Result): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(`Loading ${name} failed: ${error.message}`);
  return schema.parse(data);
}

/** Admin data depends on the request, so nothing here runs at build time. */
async function admin() {
  await connection();
  return createServerClient();
}

const isId = (value: string) => z.uuid().safeParse(value).success;
const midnight = (date: string) => `${date}T00:00:00+08:00`;
const now = () => new Date().toISOString();

// Overview -------------------------------------------------------------------

const overview = z.object({
  bookings_today: z.number(),
  bookings_upcoming: z.number(),
  occupancy_percent: z.number(),
  revenue_30_days_cents: z.number(),
  revenue_by_activity: z.array(z.object({ name: z.string(), cents: z.number() })),
  new_retreat_requests: z.number(),
});

export async function getOverview() {
  const db = await admin();
  return read("the overview", overview, db.rpc("admin_overview"));
}

// Bookings -------------------------------------------------------------------

const booking = z.object({
  id: z.string(),
  kind: z.enum(["class", "individual"]),
  reference: z.string(),
  status: z.enum(bookingStatuses),
  price_cents: z.number(),
  created_at: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  session_id: z.string().nullable(),
  activity_id: z.string(),
  activity_name: z.string(),
  staff_id: z.string(),
  staff_name: z.string(),
  auto_assigned: z.boolean(),
  customer_id: z.string(),
  customer_name: z.string(),
  customer_email: z.string(),
  payment_status: z.enum(["simulated_paid", "voided"]).nullable(),
});
export type Booking = z.infer<typeof booking>;

export const PAGE_SIZE = 25;
export const bookingPeriods = {
  upcoming: "Upcoming",
  today: "Today",
  past: "Past",
  all: "All dates",
} as const;
export const bookingSorts = {
  date: "Session date",
  recent: "Newest booking",
  price: "Highest price",
} as const;

export type BookingFilters = {
  search?: string;
  /** "active" is everything but cancelled. */
  status?: BookingStatus | "active";
  kind?: "class" | "individual";
  period?: keyof typeof bookingPeriods;
  sort?: keyof typeof bookingSorts;
  activity?: string;
  staff?: string;
  customer?: string;
  session?: string;
  page?: number;
  limit?: number;
};

/** Keeps what a name, email or reference can contain, so a search never changes the filter around it. */
export const cleanSearch = (value: string) =>
  value
    .replace(/[^\p{L}\p{N}@.\- ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);

export async function getBookings(filters: BookingFilters) {
  const db = await admin();
  const size = filters.limit ?? PAGE_SIZE;
  const from = ((filters.page ?? 1) - 1) * size;
  let query = db.from("booking_overview").select("*", { count: "exact" });
  const search = cleanSearch(filters.search ?? "");
  if (search) {
    query = query.or(
      ["reference", "customer_name", "customer_email", "activity_name", "staff_name"]
        .map((column) => `${column}.ilike."%${search}%"`)
        .join(","),
    );
  }
  for (const [column, value] of [
    ["status", filters.status === "active" ? undefined : filters.status],
    ["kind", filters.kind],
    ["activity_id", filters.activity],
    ["staff_id", filters.staff],
    ["customer_id", filters.customer],
    ["session_id", filters.session],
  ] as const) {
    if (value) query = query.eq(column, value);
  }
  if (filters.status === "active") query = query.neq("status", "cancelled");
  const today = studioDay(new Date());
  if (filters.period === "upcoming") query = query.gt("starts_at", now());
  if (filters.period === "past") query = query.lte("starts_at", now());
  if (filters.period === "today") {
    query = query.gte("starts_at", midnight(today)).lt("starts_at", midnight(addDays(today, 1)));
  }
  const ascending = filters.period === "upcoming" || filters.period === "today";
  if (filters.sort === "recent") query = query.order("created_at", { ascending: false });
  else if (filters.sort === "price") query = query.order("price_cents", { ascending: false });
  else query = query.order("starts_at", { ascending });

  const { data, error, count } = await query.order("id").range(from, from + size - 1);
  // A page beyond the end, for example after a reset.
  if (error?.code === "PGRST103") return { rows: [], count: 0 };
  if (error) throw new Error(`Loading bookings failed: ${error.message}`);
  return { rows: z.array(booking).parse(data), count: count ?? 0 };
}

export async function getBooking(id: string) {
  const db = await admin();
  if (!isId(id)) return null;
  return read(
    "the booking",
    booking.nullable(),
    db.from("booking_overview").select("*").eq("id", id).maybeSingle(),
  );
}

// Calendar and classes -------------------------------------------------------

const calendarEntry = z.object({
  kind: z.enum(["class", "individual", "retreat", "time_off"]),
  target_id: z.string(),
  title: z.string(),
  staff_id: z.string(),
  staff_name: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  booked: z.number().nullable(),
  capacity: z.number().nullable(),
  outside_hours: z.boolean(),
});
export type CalendarEntry = z.infer<typeof calendarEntry>;

export async function getCalendarEntries(options: {
  from: string;
  days: number;
  activity?: string;
  staff?: string;
  kind?: Kind;
}) {
  const db = await admin();
  let query = db
    .from("calendar_entries")
    .select("*")
    .lt("starts_at", midnight(addDays(options.from, options.days)))
    .gt("ends_at", midnight(options.from))
    .order("starts_at")
    .order("title")
    .limit(1000);
  if (options.activity) query = query.eq("activity_id", options.activity);
  if (options.staff) query = query.eq("staff_id", options.staff);
  if (options.kind) query = query.eq("kind", options.kind);
  return read("the calendar", z.array(calendarEntry), query);
}

const named = z.object({ id: z.string(), name: z.string() });
const classSession = z.object({
  id: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  capacity: z.number(),
  price_cents: z.number(),
  status: z.enum(["scheduled", "cancelled"]),
  booked: z.number(),
  remaining: z.number(),
  activity: named,
  staff: named,
});
const classColumns = `id, starts_at, ends_at, capacity, price_cents, status, booked, remaining,
  activity:activities(id, name), staff:staff_profiles(id, name)`;

export async function getClassSession(id: string) {
  const db = await admin();
  if (!isId(id)) return null;
  return read(
    "the class",
    classSession.nullable(),
    db.from("class_session_overview").select(classColumns).eq("id", id).maybeSingle(),
  );
}

/** Classes of an activity that can still take someone. */
export async function getOpenClasses(activity: string) {
  const db = await admin();
  return read(
    "classes",
    z.array(classSession),
    db
      .from("class_session_overview")
      .select(classColumns)
      .eq("activity_id", activity)
      .eq("status", "scheduled")
      .gt("starts_at", now())
      .gt("remaining", 0)
      .order("starts_at")
      .limit(40),
  );
}

export async function getSlots(activity: string, date: string) {
  const db = await admin();
  return read(
    "free times",
    z.array(z.object({ starts_at: z.string(), staff_ids: z.array(z.string()) })),
    db.rpc("available_slots", { p_activity_id: activity, p_date: date }),
  );
}

// Activities -----------------------------------------------------------------

const activity = z.object({
  id: z.string(),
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
  active: z.boolean(),
  sort_order: z.number(),
  category: z.object({ slug: z.string(), name: z.string(), sort_order: z.number() }),
  staff: z.array(named),
});
export type AdminActivity = z.infer<typeof activity>;

export async function getAdminActivities() {
  const db = await admin();
  const rows = await read(
    "activities",
    z.array(activity),
    db.from("activities").select(
      `id, slug, name, summary, description, image, format, level, duration_minutes, price_cents, capacity,
         active, sort_order, category:activity_categories(slug, name, sort_order),
         staff:staff_profiles!staff_activities(id, name)`,
    ),
  );
  return rows.sort(
    (a, b) =>
      a.category.sort_order - b.category.sort_order ||
      a.sort_order - b.sort_order ||
      a.name.localeCompare(b.name),
  );
}

// Staff ----------------------------------------------------------------------

const staffMember = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  role: z.string(),
  bio: z.string(),
  specialties: z.array(z.string()),
  certifications: z.array(z.string()),
  languages: z.array(z.string()),
  active: z.boolean(),
  activities: z.array(named),
  hours: z.array(z.object({ weekday: z.number(), start_time: z.string(), end_time: z.string() })),
  time_off: z.array(
    z.object({ id: z.string(), starts_at: z.string(), ends_at: z.string(), reason: z.string().nullable() }),
  ),
});
export type AdminStaff = z.infer<typeof staffMember>;

export async function getAdminStaff() {
  const db = await admin();
  return read(
    "staff",
    z.array(staffMember),
    db
      .from("staff_profiles")
      .select(
        `id, slug, name, role, bio, specialties, certifications, languages, active,
         activities!staff_activities(id, name),
         hours:availability_rules(weekday, start_time, end_time),
         time_off:availability_exceptions(id, starts_at, ends_at, reason)`,
      )
      .order("sort_order"),
  );
}

// Customers ------------------------------------------------------------------

const customer = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  is_demo: z.boolean(),
  created_at: z.string(),
  bookings: z.number(),
  paid_cents: z.number(),
  last_visit: z.string().nullable(),
  requests: z.number(),
});

export async function getCustomers(options: { search?: string; page: number }) {
  const db = await admin();
  const from = (options.page - 1) * PAGE_SIZE;
  let query = db.from("customer_overview").select("*", { count: "exact" });
  const search = cleanSearch(options.search ?? "");
  if (search) query = query.or(`name.ilike."%${search}%",email.ilike."%${search}%"`);
  const { data, error, count } = await query
    .order("is_demo")
    .order("name")
    .order("id")
    .range(from, from + PAGE_SIZE - 1);
  if (error?.code === "PGRST103") return { rows: [], count: 0 };
  if (error) throw new Error(`Loading customers failed: ${error.message}`);
  return { rows: z.array(customer).parse(data), count: count ?? 0 };
}

export async function getCustomer(id: string) {
  const db = await admin();
  if (!isId(id)) return null;
  return read(
    "the customer",
    customer.nullable(),
    db.from("customer_overview").select("*").eq("id", id).maybeSingle(),
  );
}

// Retreats -------------------------------------------------------------------

const retreat = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  duration_days: z.number(),
  price_cents: z.number(),
  group_size: z.number(),
  program: z.array(z.object({ title: z.string(), description: z.string() })),
  active: z.boolean(),
  sessions: z.array(
    z.object({
      id: z.string(),
      starts_on: z.string(),
      ends_on: z.string(),
      status: z.enum(["scheduled", "cancelled"]),
    }),
  ),
  activities: z.array(named),
  staff: z.array(named),
});
export type AdminRetreat = z.infer<typeof retreat>;

export async function getAdminRetreats() {
  const db = await admin();
  const rows = await read(
    "retreats",
    z.array(retreat),
    db
      .from("retreat_programs")
      .select(
        `id, slug, name, summary, description, image, duration_days, price_cents, group_size, program, active,
         sessions:retreat_sessions(id, starts_on, ends_on, status),
         activities!retreat_activities(id, name), staff:staff_profiles!retreat_staff(id, name)`,
      )
      .order("sort_order"),
  );
  return rows.map((row) => ({
    ...row,
    sessions: row.sessions.sort((a, b) => a.starts_on.localeCompare(b.starts_on)),
  }));
}

const request = z.object({
  id: z.string(),
  reference: z.string(),
  status: z.enum(requestStatuses),
  preferred_start: z.string(),
  preferred_end: z.string(),
  participants: z.number(),
  duration_days: z.number(),
  category_slugs: z.array(z.string()),
  notes: z.string(),
  internal_notes: z.string(),
  proposal: z.string(),
  proposal_cents: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  program_id: z.string().nullable(),
  program_name: z.string().nullable(),
  customer_id: z.string(),
  customer_name: z.string(),
  customer_email: z.string(),
});

export async function getRetreatRequests(customerId?: string) {
  const db = await admin();
  let query = db
    .from("retreat_request_overview")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (customerId) query = query.eq("customer_id", customerId);
  return read("retreat requests", z.array(request), query);
}

export async function getRetreatRequest(id: string) {
  const db = await admin();
  if (!isId(id)) return null;
  return read(
    "the request",
    request.nullable(),
    db.from("retreat_request_overview").select("*").eq("id", id).maybeSingle(),
  );
}
