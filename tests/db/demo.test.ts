import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createDb, one } from "./helpers";

let db: PGlite;
beforeAll(async () => {
  db = await createDb();
  await db.exec("select reset_demo()");
}, 60_000);
afterAll(() => db.close());

it("seeds a populated studio, with full and nearly full classes", async () => {
  const counts = await one<Record<string, number>>(
    db,
    `select
    (select count(*)::int from activities) as activities,
    (select count(*)::int from staff_profiles) as staff,
    (select count(*)::int from class_sessions where starts_at > now()) as upcoming,
    (select count(*)::int from class_session_overview where starts_at > now() and remaining = 0) as full_classes,
    (select count(*)::int from class_session_overview where starts_at > now() and remaining = 1) as nearly_full,
    (select count(*)::int from individual_appointments where starts_at > now()) as appointments,
    (select count(*)::int from custom_retreat_requests) as requests`,
  );
  console.log(counts);
  expect(counts).toMatchObject({ activities: 9, staff: 6, requests: 4 });
  expect(counts.upcoming).toBeGreaterThan(60);
  expect(counts.full_classes).toBeGreaterThan(0);
  expect(counts.nearly_full).toBeGreaterThan(0);
  expect(counts.appointments).toBeGreaterThan(5);
});

it("leaves no activity without a teacher, nor a group class without a date", async () => {
  const row = await one<{ untaught: number; undated: number }>(
    db,
    `select
    (select count(*)::int from activities a
      where not exists (select from staff_activities where activity_id = a.id)) as untaught,
    (select count(*)::int from activities a where format = 'group' and not exists
      (select from class_sessions where activity_id = a.id and starts_at > now())) as undated`,
  );
  expect(row).toEqual({ untaught: 0, undated: 0 });
});

it("gives every booking exactly one payment, and none in the future", async () => {
  const row = await one<{ bookings: number; payments: number; future: number }>(
    db,
    `select
    (select count(*)::int from class_bookings) + (select count(*)::int from individual_appointments) as bookings,
    (select count(*)::int from payments) as payments,
    (select count(*)::int from payments where created_at > now()) as future`,
  );
  expect(row.payments).toBe(row.bookings);
  expect(row.future).toBe(0);
});

it("erases visitor data on reset", async () => {
  await db.exec(
    "select upsert_customer('Visitor', 'visitor@example.com'); select consume_quota('x', 5, 60);",
  );
  await db.exec("select reset_demo()");
  const row = await one<{ visitors: number; events: number }>(
    db,
    `select
    (select count(*)::int from customers where not is_demo) as visitors,
    (select count(*)::int from rate_limit_events) as events`,
  );
  expect(row).toEqual({ visitors: 0, events: 0 });
}, 60_000); // Rebuilds the whole demo.

it("gives public roles no access to any table or function", async () => {
  const row = await one<{ tables: number; no_rls: number; functions: number }>(
    db,
    `select
    (select count(*)::int from pg_class c, unnest(array['anon', 'authenticated']) r
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')
        and has_table_privilege(r, c.oid, 'select, insert, update, delete')) as tables,
    (select count(*)::int from pg_class where relnamespace = 'public'::regnamespace
      and relkind = 'r' and not relrowsecurity) as no_rls,
    (select count(*)::int from pg_proc p, unnest(array['anon', 'authenticated']) r
      where p.pronamespace = 'public'::regnamespace and has_function_privilege(r, p.oid, 'execute')) as functions`,
  );
  expect(row).toEqual({ tables: 0, no_rls: 0, functions: 0 });
});

it("lets the server role book, but not the public one", async () => {
  await db.exec("set role service_role");
  await expect(db.query("select admin_overview()")).resolves.toBeDefined();
  await db.exec("set role anon");
  await expect(db.query("select * from customers")).rejects.toThrow("permission denied");
  await expect(db.query("select reset_demo()")).rejects.toThrow("permission denied");
  await db.exec("reset role");
});

it("places the studio in Singapore, without calling it a demo", async () => {
  const row = await one<{
    address: string;
    timezone: string;
    currency: string;
    stale: number;
    content: string;
  }>(
    db,
    `select s.address, s.timezone, s.currency,
    (select count(*)::int from pg_proc where pronamespace = 'public'::regnamespace
      and prosrc like '%Makassar%') as stale,
    concat((select json_agg(p) from staff_profiles p), (select json_agg(r) from retreat_programs r),
      (select json_agg(q) from custom_retreat_requests q), (select json_agg(c.email) from customers c),
      row_to_json(s)) as content
    from studio_settings s`,
  );
  expect(row).toMatchObject({ timezone: "Asia/Singapore", currency: "USD", stale: 0 });
  expect(row.address).toContain("Singapore");
  expect(row.content).toContain("booking@oasium.com");
  expect(row.content).not.toMatch(/ubud|\bbali\b|fictional|demo\b/i);
});
