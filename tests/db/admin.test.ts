import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { createDb, one } from "./helpers";

let db: PGlite;
beforeAll(async () => {
  db = await createDb();
  await db.exec("select reset_demo()");
}, 60_000);
afterAll(() => db.close());
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));

async function fails(sql: string, params: unknown[], message: string) {
  await db.exec("savepoint attempt");
  await expect(db.query(sql, params)).rejects.toThrow(message);
  await db.exec("rollback to savepoint attempt");
}
const idOf = async (table: string, slug: string) =>
  (await one<{ id: string }>(db, `select id from ${table} where slug = $1`, [slug])).id;
/** A studio time on the next given weekday, at least three weeks ahead. */
const at = async (weekday: number, time: string) =>
  (
    await one<{ t: Date }>(
      db,
      `select (d::date + $2::time) at time zone 'Asia/Makassar' as t
       from generate_series((now() at time zone 'Asia/Makassar')::date + 40, now() + interval '50 days', '1 day') d
       where extract(dow from d) = $1 limit 1`,
      [weekday, time],
    )
  ).t;
const SAVE_SESSION = "select save_class_session($1, $2, $3, $4, $5, $6) as id";
const openClass = (where = "") =>
  one<{ id: string; activity_id: string; staff_id: string; booked: number }>(
    db,
    `select * from class_session_overview where starts_at > now() + interval '1 day' and status = 'scheduled'
     and remaining > 1 and booked > 0 ${where} order by starts_at limit 1`,
  );

it("masks what visitors typed in every admin view, but not demo customers", async () => {
  const session = await openClass();
  await db.query("select book_class($1, 'Maria Dupont', 'maria@secret.example', $2)", [
    session.id,
    randomUUID(),
  ]);
  await db.query(
    `select submit_retreat_request('Maria Dupont', 'maria@secret.example', null, current_date + 30,
     current_date + 40, 2, 3, '{}', 'My private note', $1)`,
    [randomUUID()],
  );
  for (const view of ["booking_overview", "customer_overview", "retreat_request_overview"]) {
    const { rows } = await db.query(`select * from ${view}`);
    const text = JSON.stringify(rows);
    expect(text).toContain("M••• D•••");
    expect(text).toContain("m•••@•••");
    if (view !== "retreat_request_overview") expect(text).toContain("anna.keller@demo.example");
    expect(text).not.toMatch(/Dupont|secret|private note/);
  }
});

it("lists every booking once, with its payment", async () => {
  const row = await one<{ listed: number; unpaid: number; total: number }>(
    db,
    `select (select count(*)::int from booking_overview) as listed,
      (select count(*)::int from booking_overview where payment_status is null) as unpaid,
      (select count(*)::int from class_bookings) + (select count(*)::int from individual_appointments) as total`,
  );
  expect(row.listed).toBe(row.total);
  expect(row.unpaid).toBe(0);
  const { o } = await one<{ o: { revenue_30_days_cents: number; revenue_by_activity: { cents: number }[] } }>(
    db,
    "select admin_overview() as o",
  );
  expect(o.revenue_by_activity.reduce((sum, item) => sum + item.cents, 0)).toBe(o.revenue_30_days_cents);
});

it("creates and edits classes, with the staff rules", async () => {
  const [hatha, ayu, noah] = await Promise.all([
    idOf("activities", "hatha-yoga"),
    idOf("staff_profiles", "ayu-paramita"),
    idOf("staff_profiles", "noah-lindqvist"),
  ]);
  const start = await at(1, "10:00");
  const { id } = await one<{ id: string }>(db, SAVE_SESSION, [null, hatha, ayu, start, 14, 1800]);
  const { minutes } = await one<{ minutes: number }>(
    db,
    "select (extract(epoch from ends_at - starts_at) / 60)::int as minutes from class_sessions where id = $1",
    [id],
  );
  expect(minutes).toBe(75);

  await fails(SAVE_SESSION, [null, hatha, ayu, start, 14, 1800], "STAFF_UNAVAILABLE"); // Already teaching.
  await fails(SAVE_SESSION, [null, hatha, noah, start, 14, 1800], "STAFF_NOT_QUALIFIED");
  await fails(SAVE_SESSION, [null, hatha, ayu, await at(1, "18:00"), 14, 1800], "STAFF_UNAVAILABLE"); // Off work.
  await fails(SAVE_SESSION, [null, hatha, ayu, new Date(Date.now() - 1000), 14, 1800], "DATE_IN_PAST");
  await db.query(SAVE_SESSION, [id, hatha, ayu, await at(1, "13:00"), 10, 2000]);
  await db.query("select cancel_class_session($1)", [id]);
  await fails("select cancel_class_session($1)", [id], "SESSION_CLOSED");
  await fails(SAVE_SESSION, [id, hatha, ayu, start, 10, 2000], "SESSION_CLOSED");
});

it("moves a class booking to another date of the same class", async () => {
  const from = await openClass();
  const booking = await one<{ id: string; customer_id: string }>(
    db,
    "select id, customer_id from class_bookings where session_id = $1 and status = 'confirmed' limit 1",
    [from.id],
  );
  const to = await one<{ id: string }>(
    db,
    `select s.id from class_session_overview s where activity_id = $1 and id <> $2 and starts_at > now()
     and status = 'scheduled' and remaining > 0
     and not exists (select 1 from class_bookings where session_id = s.id and customer_id = $3) limit 1`,
    [from.activity_id, from.id, booking.customer_id],
  );
  await db.query("select move_class_booking($1, $2)", [booking.id, to.id]);
  const after = await one<{ booked: number }>(db, "select booked from class_session_overview where id = $1", [
    from.id,
  ]);
  expect(after.booked).toBe(from.booked - 1);

  const other = await openClass(`and activity_id <> '${from.activity_id}'`);
  await fails("select move_class_booking($1, $2)", [booking.id, other.id], "SESSION_UNAVAILABLE");
});

const activity = {
  category: "yoga",
  name: "Hatha Yoga",
  summary: "Summary",
  description: "Description",
  image: null,
  format: "group",
  level: null,
  duration_minutes: 60,
  price_cents: 2000,
  capacity: 10,
  active: true,
};
const SAVE_ACTIVITY = "select save_activity($1, $2, $3) as id";

it("creates, orders and protects activities", async () => {
  const [hatha, vinyasa, ayu] = await Promise.all([
    idOf("activities", "hatha-yoga"),
    idOf("activities", "vinyasa-flow"),
    idOf("staff_profiles", "ayu-paramita"),
  ]);
  const { id } = await one<{ id: string }>(db, SAVE_ACTIVITY, [null, activity, [ayu]]);
  const created = await one<{ slug: string }>(db, "select slug from activities where id = $1", [id]);
  expect(created.slug).toBe("hatha-yoga-2");
  await db.query(SAVE_ACTIVITY, [id, { ...activity, format: "individual", capacity: null }, []]);

  await fails(
    SAVE_ACTIVITY,
    [hatha, { ...activity, format: "individual", capacity: null }, [ayu]],
    "ACTIVITY_IN_USE",
  );
  await fails(SAVE_ACTIVITY, [hatha, activity, []], "STAFF_HAS_COMMITMENTS");

  await db.query("select reorder_activity($1, true)", [vinyasa]);
  const { rows } = await db.query<{ slug: string }>(
    `select a.slug from activities a join activity_categories c on c.id = a.category_id
     where c.slug = 'yoga' order by a.sort_order`,
  );
  expect(rows.map((row) => row.slug).slice(0, 2)).toEqual(["vinyasa-flow", "hatha-yoga"]);
});

it("stops booking classes of a deactivated activity", async () => {
  const session = await openClass();
  await db.query("update activities set active = false where id = $1", [session.activity_id]);
  await fails(
    "select book_class($1, 'Test Guest', 'guest@example.com', $2)",
    [session.id, randomUUID()],
    "SESSION_UNAVAILABLE",
  );
});

it("saves staff, working hours and time off", async () => {
  const yin = await idOf("activities", "yin-yoga");
  const profile = {
    name: "New Teacher",
    role: "Teacher",
    bio: "Bio",
    specialties: ["Yin"],
    certifications: [],
    languages: ["English"],
    active: true,
  };
  const save = "select save_staff($1, $2, $3, $4) as id";
  const hours = JSON.stringify([{ weekday: 1, start: "09:00", end: "12:00" }]);
  const { id } = await one<{ id: string }>(db, save, [null, profile, [yin], hours]);
  await db.query(SAVE_SESSION, [null, yin, id, await at(1, "09:00"), 10, 1800]);

  await fails(save, [id, { ...profile, active: false }, [yin], hours], "STAFF_HAS_COMMITMENTS");
  await fails(save, [id, profile, [], hours], "STAFF_HAS_COMMITMENTS");
  const off = "select add_time_off($1, current_date + $2::int, current_date + $3::int, 'Holiday')";
  await fails(off, [id, 35, 55], "STAFF_HAS_COMMITMENTS");
  await fails(off, [id, -5, -3], "DATE_IN_PAST");
  await db.query(off, [id, 2, 30]);

  // Shorter hours keep the class, and flag it in the calendar.
  await db.query(save, [id, profile, [yin], "[]"]);
  const entry = await one<{ outside_hours: boolean }>(
    db,
    "select outside_hours from calendar_entries where staff_id = $1 and kind = 'class'",
    [id],
  );
  expect(entry.outside_hours).toBe(true);
});

it("saves retreats and keeps their team free", async () => {
  const [ayu, yin] = await Promise.all([
    idOf("staff_profiles", "ayu-paramita"),
    idOf("activities", "yin-yoga"),
  ]);
  const day = { title: "Day", description: "Text" };
  const data = {
    name: "New Retreat",
    summary: "Summary",
    description: "Description",
    image: null,
    price_cents: 1000,
    group_size: 8,
    program: [day, day],
    active: true,
  };
  const save = "select save_retreat($1, $2, $3, $4) as id";
  const { id } = await one<{ id: string }>(db, save, [null, data, [yin], [ayu]]);
  const add = "select add_retreat_session($1, (now() at time zone 'Asia/Makassar')::date + $2::int)";
  await fails(add, [id, 0], "DATE_IN_PAST");
  await fails(add, [id, 1], "STAFF_UNAVAILABLE"); // Ayu teaches within any two days.
  await db.query(add, [id, 45]);
  await db.query(save, [id, { ...data, program: [day, day, day] }, [yin], [ayu]]);
  const session = await one<{ id: string; days: number }>(
    db,
    "select id, ends_on - starts_on + 1 as days from retreat_sessions where program_id = $1",
    [id],
  );
  expect(session.days).toBe(3);
  const entries = () =>
    one<{ n: number }>(db, "select count(*)::int as n from calendar_entries where target_id = $1", [id]);
  expect((await entries()).n).toBe(1);
  await db.query("select cancel_retreat_session($1)", [session.id]);
  expect((await entries()).n).toBe(0);
  await db.query(add, [id, 45]);
  expect((await entries()).n).toBe(1);
});

it("saves settings and opening hours", async () => {
  await db.query("select save_settings($1, $2)", [
    {
      name: "Studio",
      address: "Address",
      phone: "1",
      email: "a@b.example",
      lead_time_minutes: 60,
      horizon_days: 30,
      buffer_minutes: 10,
      cancellation_policy: "Policy",
    },
    JSON.stringify([{ weekday: 1, start: "09:00", end: "12:00" }]),
  ]);
  const row = await one<{ horizon_days: number; days: number }>(
    db,
    "select horizon_days, (select count(*)::int from opening_hours) as days from studio_settings",
  );
  expect(row).toEqual({ horizon_days: 30, days: 1 });
});
