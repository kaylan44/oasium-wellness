// Fires simultaneous bookings at the configured database, then resets the demo.
// Usage: pnpm check:concurrency. It erases visitor data: only for the demo project.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

async function must(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

/** Runs all calls at once and counts results by outcome. */
async function race(calls) {
  const results = await Promise.all(calls.map((call) => call));
  const tally = {};
  for (const { error } of results) {
    const key = error ? error.message : "ok";
    tally[key] = (tally[key] ?? 0) + 1;
  }
  return { tally, ids: new Set(results.filter((r) => !r.error).map((r) => r.data)) };
}

const bookClass = (session, email, key = randomUUID()) =>
  db.rpc("book_class", { p_session_id: session, p_name: "Race Test", p_email: email, p_key: key });

const sessions = (filter) =>
  must(
    filter(
      db
        .from("class_session_overview")
        .select("id, remaining")
        .eq("status", "scheduled")
        .gt("starts_at", new Date(Date.now() + 3_600_000).toISOString()),
    ).limit(1),
  );

try {
  const [last] = await sessions((q) => q.eq("remaining", 1));
  const lastPlace = await race(
    Array.from({ length: 12 }, (_, i) => bookClass(last.id, `race${i}@example.com`)),
  );
  console.log("Last place, 12 customers:", lastPlace.tally);
  assert.deepEqual(lastPlace.tally, { ok: 1, SESSION_FULL: 11 });

  const [open] = await sessions((q) => q.gte("remaining", 8));
  const sameEmail = await race(Array.from({ length: 8 }, () => bookClass(open.id, "same@example.com")));
  console.log("Same email, 8 requests:", sameEmail.tally);
  assert.deepEqual(sameEmail.tally, { ok: 1, ALREADY_BOOKED: 7 });

  const key = randomUUID();
  const doubleClick = await race(
    Array.from({ length: 6 }, () => bookClass(open.id, "double@example.com", key)),
  );
  console.log("Same form sent 6 times:", doubleClick.tally, "distinct bookings:", doubleClick.ids.size);
  assert.deepEqual(doubleClick.tally, { ok: 6 });
  assert.equal(doubleClick.ids.size, 1);

  const [{ id: massage }] = await must(db.from("activities").select("id").eq("slug", "relaxing-massage"));
  let slot;
  for (let day = 2; day < 30 && !slot; day++) {
    const date = new Date(Date.now() + day * 86_400_000).toISOString().slice(0, 10);
    const slots = await must(db.rpc("available_slots", { p_activity_id: massage, p_date: date }));
    slot = slots.find((s) => s.staff_ids.length === 2);
  }
  assert.ok(slot, "No slot with two therapists");
  const appointments = await race(
    Array.from({ length: 10 }, (_, i) =>
      db.rpc("book_appointment", {
        p_activity_id: massage,
        p_starts_at: slot.starts_at,
        p_staff_id: null,
        p_name: "Race Test",
        p_email: `slot${i}@example.com`,
        p_key: randomUUID(),
      }),
    ),
  );
  console.log("One slot, two therapists, 10 customers:", appointments.tally);
  assert.deepEqual(appointments.tally, { ok: 2, SLOT_UNAVAILABLE: 8 });
  console.log("All concurrency checks passed.");
} finally {
  await must(db.rpc("reset_demo"));
  console.log("Demo data restored.");
}
