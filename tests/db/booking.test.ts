import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from "vitest";
import { createDb, one } from "./helpers";

let db: PGlite;
beforeAll(async () => {
  db = await createDb();
  await db.exec("select reset_demo()");
}, 60_000);
afterAll(() => db.close());
// Each test runs in a transaction that is rolled back.
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));

/** Expects a failure without aborting the surrounding transaction. */
async function fails(sql: string, params: unknown[], message: string) {
  await db.exec("savepoint attempt");
  await expect(db.query(sql, params)).rejects.toThrow(message);
  await db.exec("rollback to savepoint attempt");
}

const BOOK_CLASS = "select book_class($1, $2, $3, $4) as id";
const BOOK_APPT = "select book_appointment($1, $2, $3, $4, $5, $6) as id";

const openSession = (remaining: string) =>
  one<{ id: string; remaining: number; price_cents: number }>(
    db,
    `select id, remaining, price_cents from class_session_overview
     where starts_at > now() and status = 'scheduled' and remaining ${remaining} order by starts_at limit 1`,
  );

async function massageSlot(minStaff = 1) {
  const activity = await one<{ id: string }>(db, "select id from activities where slug = 'relaxing-massage'");
  const slot = await one<{ starts_at: Date; staff_ids: string[] }>(
    db,
    `select s.starts_at, s.staff_ids from generate_series(1, 30) d,
       lateral available_slots($1, (now() at time zone 'Asia/Singapore')::date + d) s
     where cardinality(s.staff_ids) >= $2 order by s.starts_at limit 1`,
    [activity.id, minStaff],
  );
  return { activityId: activity.id, startsAt: slot.starts_at, staffIds: slot.staff_ids };
}

describe("group classes", () => {
  it("books a place and records a simulated payment at the server price", async () => {
    const session = await openSession("> 1");
    const { id } = await one<{ id: string }>(db, BOOK_CLASS, [
      session.id,
      "Test Guest",
      " Guest@Example.com ",
      randomUUID(),
    ]);
    const row = await one<Record<string, unknown>>(
      db,
      `select c.email, c.is_demo, b.status, p.amount_cents, p.provider, p.status as payment
       from class_bookings b join customers c on c.id = b.customer_id
       join payments p on p.class_booking_id = b.id where b.id = $1`,
      [id],
    );
    expect(row).toEqual({
      email: "guest@example.com",
      is_demo: false,
      status: "confirmed",
      amount_cents: session.price_cents,
      provider: "simulated",
      payment: "simulated_paid",
    });
  });

  it("sells the last place once", async () => {
    const session = await openSession("= 1");
    await db.query(BOOK_CLASS, [session.id, "First Guest", "first@example.com", randomUUID()]);
    await fails(BOOK_CLASS, [session.id, "Second Guest", "second@example.com", randomUUID()], "SESSION_FULL");
  });

  it("rejects the same email twice, whatever its case", async () => {
    const session = await openSession("> 2");
    await db.query(BOOK_CLASS, [session.id, "Guest", "same@example.com", randomUUID()]);
    await fails(BOOK_CLASS, [session.id, "Guest", "SAME@example.com", randomUUID()], "ALREADY_BOOKED");
  });

  it("returns the same booking when a form is submitted twice", async () => {
    const session = await openSession("> 2");
    const params = [session.id, "Guest", "twice@example.com", randomUUID()];
    const a = await one<{ id: string }>(db, BOOK_CLASS, params);
    const b = await one<{ id: string }>(db, BOOK_CLASS, params);
    expect(b.id).toBe(a.id);
  });

  it("releases the place and voids the payment on cancellation", async () => {
    const session = await openSession("= 1");
    const { id } = await one<{ id: string }>(db, BOOK_CLASS, [
      session.id,
      "Guest",
      "a@example.com",
      randomUUID(),
    ]);
    await db.query("select set_booking_status($1, 'cancelled')", [id]);
    const payment = await one<{ status: string }>(
      db,
      "select status from payments where class_booking_id = $1",
      [id],
    );
    expect(payment.status).toBe("voided");
    await db.query(BOOK_CLASS, [session.id, "Other", "b@example.com", randomUUID()]);
    await fails("select set_booking_status($1, 'confirmed')", [id], "ALREADY_CANCELLED");
  });

  it("refuses past sessions and a capacity below current bookings", async () => {
    const past = await one<{ id: string }>(
      db,
      "select id from class_sessions where starts_at < now() limit 1",
    );
    await fails(BOOK_CLASS, [past.id, "Guest", "p@example.com", randomUUID()], "SESSION_UNAVAILABLE");
    const full = await openSession("= 0");
    await fails("update class_sessions set capacity = 1 where id = $1", [full.id], "CAPACITY_BELOW_BOOKINGS");
  });
});

describe("individual sessions", () => {
  it("books the chosen person, then blocks overlaps and the buffer", async () => {
    const { activityId, startsAt, staffIds } = await massageSlot();
    await db.query(BOOK_APPT, [activityId, startsAt, staffIds[0], "Guest", "a@example.com", randomUUID()]);
    for (const minutes of [0, 30, 60]) {
      const at = new Date(startsAt.getTime() + minutes * 60_000);
      await fails(
        BOOK_APPT,
        [activityId, at, staffIds[0], "Other", "b@example.com", randomUUID()],
        "SLOT_UNAVAILABLE",
      );
    }
  });

  it("spreads automatic assignment over available people", async () => {
    const { activityId, startsAt, staffIds } = await massageSlot(2);
    for (const email of ["a@example.com", "b@example.com"]) {
      await db.query(BOOK_APPT, [activityId, startsAt, null, "Guest", email, randomUUID()]);
    }
    const { rows } = await db.query<{ staff_id: string }>(
      "select staff_id from individual_appointments where activity_id = $1 and starts_at = $2",
      [activityId, startsAt],
    );
    expect(rows.map((r) => r.staff_id).sort()).toEqual([...staffIds].sort());
    await fails(
      BOOK_APPT,
      [activityId, startsAt, null, "Guest", "c@example.com", randomUUID()],
      "SLOT_UNAVAILABLE",
    );
  });

  it("rejects unqualified staff, for guests and for the admin", async () => {
    const { activityId, startsAt, staffIds } = await massageSlot();
    const coach = await one<{ id: string }>(db, "select id from staff_profiles where slug = 'claire-delmas'");
    await fails(
      BOOK_APPT,
      [activityId, startsAt, coach.id, "Guest", "a@example.com", randomUUID()],
      "STAFF_NOT_QUALIFIED",
    );
    const { id } = await one<{ id: string }>(db, BOOK_APPT, [
      activityId,
      startsAt,
      staffIds[0],
      "Guest",
      "a@example.com",
      randomUUID(),
    ]);
    await fails(
      "update individual_appointments set staff_id = $2 where id = $1",
      [id, coach.id],
      "STAFF_NOT_QUALIFIED",
    );
  });

  it("rejects closed hours, off-grid times and the past", async () => {
    const { activityId, startsAt } = await massageSlot();
    const attempts = [
      new Date(startsAt.getTime() + 7 * 60_000),
      new Date(startsAt.toISOString().slice(0, 10) + "T19:00:00Z"), // 03:00 in Singapore
      new Date(Date.now() - 86_400_000),
    ];
    for (const at of attempts) {
      await fails(
        BOOK_APPT,
        [activityId, at, null, "Guest", "a@example.com", randomUUID()],
        "SLOT_UNAVAILABLE",
      );
    }
  });

  it("offers no slot during time off", async () => {
    const { activityId, startsAt, staffIds } = await massageSlot();
    await db.query(
      "insert into availability_exceptions (staff_id, starts_at, ends_at) values ($1, $2::timestamptz, $2::timestamptz + interval '1 hour')",
      [staffIds[0], startsAt],
    );
    await fails(
      BOOK_APPT,
      [activityId, startsAt, staffIds[0], "Guest", "a@example.com", randomUUID()],
      "SLOT_UNAVAILABLE",
    );
  });
});

describe("staff conflicts across tables", () => {
  it("blocks a class during a retreat", async () => {
    await fails(
      `insert into class_sessions (activity_id, staff_id, starts_at, ends_at, capacity, price_cents)
       select a.id, s.id, (r.starts_on + time '12:00') at time zone 'Asia/Singapore',
         (r.starts_on + time '13:00') at time zone 'Asia/Singapore', 10, 1000
       from retreat_sessions r join retreat_staff rs on rs.program_id = r.program_id
       join staff_profiles s on s.id = rs.staff_id and s.slug = 'elena-marchetti'
       join activities a on a.slug = 'yin-yoga' limit $1`,
      [1],
      "staff_commitments_no_overlap",
    );
  });

  it("blocks an appointment moved onto a class", async () => {
    const yoga = await one<{ id: string }>(db, "select id from activities where slug = 'private-yoga'");
    const target = await one<{ staff_id: string; starts_at: Date }>(
      db,
      `select c.staff_id, c.starts_at from class_sessions c join staff_profiles s on s.id = c.staff_id
           where s.slug = 'ayu-paramita' and c.starts_at > now() order by c.starts_at limit 1`,
    );
    const slot = await one<{ starts_at: Date }>(
      db,
      `select s.starts_at from generate_series(1, 30) d, lateral available_slots($1,
             (now() at time zone 'Asia/Singapore')::date + d, $2) s limit 1`,
      [yoga.id, target.staff_id],
    );
    const { id } = await one<{ id: string }>(db, BOOK_APPT, [
      yoga.id,
      slot.starts_at,
      target.staff_id,
      "Guest",
      "a@example.com",
      randomUUID(),
    ]);
    await fails(
      "select move_appointment($1, $2, $3)",
      [id, target.staff_id, target.starts_at],
      "STAFF_UNAVAILABLE",
    );
  });
});

describe("retreat requests and quotas", () => {
  it("records a request once per submission", async () => {
    const params = [
      "Guest",
      "r@example.com",
      null,
      "2099-01-01",
      "2099-01-10",
      2,
      3,
      ["yoga"],
      "Hello",
      randomUUID(),
    ];
    const sql = "select submit_retreat_request($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) as reference";
    const a = await one<{ reference: string }>(db, sql, params);
    const b = await one<{ reference: string }>(db, sql, params);
    expect(a.reference).toMatch(/^OR-[A-Z2-9]{8}$/);
    expect(b).toEqual(a);
  });

  it("stops accepting writes over the limit", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) {
      results.push((await one<{ ok: boolean }>(db, "select consume_quota('test', 3, 60) as ok")).ok);
    }
    expect(results).toEqual([true, true, true, false]);
  });
});
