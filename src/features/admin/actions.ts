"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { CATALOGUE_TAG } from "@/features/catalogue/queries";
import type { ActionResult } from "@/lib/action-result";
import { studioInstant } from "@/lib/format";
import { fieldErrors, formValues, readWeek } from "@/lib/forms";
import { allowWrite } from "@/lib/rate-limit";
import { createServerClient } from "@/lib/supabase/server";
import { adminMessage, isKnownAdminError } from "./errors";
import * as schemas from "./schema";

/*
 * Every visitor may call these actions: that is the point of the demo. Each one
 * validates its input, counts against a quota, and leaves the rules to PostgreSQL.
 */

type Operation<T> = {
  message: string;
  /** True when the public pages show what changes here. */
  catalogue?: boolean;
  href?: (data: unknown) => string;
  write: (db: SupabaseClient, value: T) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

async function execute<T>(
  schema: z.ZodType<T>,
  input: unknown,
  operation: Operation<T>,
): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  }
  try {
    if (!(await allowWrite("admin", 120, 1500))) return { ok: false, message: adminMessage("RATE_LIMITED") };
    const { data, error } = await operation.write(createServerClient(), parsed.data);
    if (error) {
      if (!isKnownAdminError(error.message)) console.error("Admin change failed", error);
      return { ok: false, message: adminMessage(error.message) };
    }
    if (operation.catalogue) updateTag(CATALOGUE_TAG);
    else refresh();
    return { ok: true, message: operation.message, href: operation.href?.(data) };
  } catch (error) {
    console.error("Admin change failed", error);
    return { ok: false, message: adminMessage("UNKNOWN") };
  }
}

// Bookings -------------------------------------------------------------------

export async function createAdminBooking(form: FormData) {
  return execute(schemas.newBookingSchema, formValues(form), {
    message: "Booking created.",
    href: (data) => `/admin/bookings/${data}`,
    write: (db, value) => {
      const common = { p_name: value.name, p_email: value.email, p_key: value.key };
      return value.target.type === "class"
        ? db.rpc("book_class", { p_session_id: value.target.value, ...common })
        : db.rpc("book_appointment", {
            p_activity_id: value.activity,
            p_starts_at: value.target.value,
            p_staff_id: value.staff,
            ...common,
          });
    },
  });
}

export async function setBookingStatus(form: FormData) {
  return execute(schemas.bookingStatusSchema, formValues(form), {
    message: "Status updated.",
    write: (db, value) => db.rpc("set_booking_status", { p_id: value.id, p_status: value.status }),
  });
}

export async function moveClassBooking(form: FormData) {
  return execute(schemas.moveClassSchema, formValues(form), {
    message: "Booking moved.",
    write: (db, value) => db.rpc("move_class_booking", { p_id: value.id, p_session_id: value.session }),
  });
}

export async function moveAppointment(form: FormData) {
  return execute(schemas.moveAppointmentSchema, formValues(form), {
    message: "Session updated.",
    write: (db, value) =>
      db.rpc("move_appointment", {
        p_id: value.id,
        p_staff_id: value.staff,
        p_starts_at: studioInstant(value.date, value.time),
      }),
  });
}

// Classes --------------------------------------------------------------------

export async function saveClassSession(form: FormData) {
  const created = !form.get("id");
  return execute(schemas.classSessionSchema, formValues(form), {
    message: created ? "Class created." : "Class saved.",
    href: created ? (data) => `/admin/calendar/${data}` : undefined,
    write: (db, value) =>
      db.rpc("save_class_session", {
        p_id: value.id,
        p_activity_id: value.activity,
        p_staff_id: value.staff,
        p_starts_at: studioInstant(value.date, value.time),
        p_capacity: value.capacity,
        p_price_cents: value.price,
      }),
  });
}

export async function cancelClassSession(form: FormData) {
  return execute(schemas.recordSchema, formValues(form), {
    message: "Class cancelled, with its bookings.",
    write: (db, value) => db.rpc("cancel_class_session", { p_id: value.id }),
  });
}

// Activities -----------------------------------------------------------------

export async function saveActivity(form: FormData) {
  const created = !form.get("id");
  return execute(schemas.activitySchema, formValues(form, ["staff"]), {
    message: created ? "Activity created." : "Activity saved.",
    catalogue: true,
    href: created ? (data) => `/admin/activities/${data}` : undefined,
    write: (db, { id, staff, duration, price, ...value }) =>
      db.rpc("save_activity", {
        p_id: id,
        p: { ...value, duration_minutes: duration, price_cents: price },
        p_staff: staff,
      }),
  });
}

export async function reorderActivity(form: FormData) {
  return execute(schemas.reorderSchema, formValues(form), {
    message: "Order updated.",
    catalogue: true,
    write: (db, value) => db.rpc("reorder_activity", { p_id: value.id, p_up: value.direction === "up" }),
  });
}

// Staff ----------------------------------------------------------------------

export async function saveStaff(form: FormData) {
  const created = !form.get("id");
  return execute(
    schemas.staffSchema,
    { ...formValues(form, ["activities"]), hours: readWeek(form) },
    {
      message: created ? "Profile created." : "Profile saved.",
      catalogue: true,
      href: created ? (data) => `/admin/staff/${data}` : undefined,
      write: (db, { id, activities, hours, ...value }) =>
        db.rpc("save_staff", { p_id: id, p: value, p_activities: activities, p_hours: hours }),
    },
  );
}

export async function addTimeOff(form: FormData) {
  return execute(schemas.timeOffSchema, formValues(form), {
    message: "Time off added.",
    write: (db, value) =>
      db.rpc("add_time_off", {
        p_staff_id: value.staff,
        p_first: value.first,
        p_last: value.last,
        p_reason: value.reason,
      }),
  });
}

export async function removeTimeOff(form: FormData) {
  return execute(schemas.recordSchema, formValues(form), {
    message: "Time off removed.",
    write: (db, value) => db.from("availability_exceptions").delete().eq("id", value.id),
  });
}

// Retreats -------------------------------------------------------------------

export async function saveRetreat(form: FormData) {
  const created = !form.get("id");
  const descriptions = form.getAll("day-description");
  const program = form
    .getAll("day-title")
    .map((title, index) => ({ title, description: descriptions[index] }));
  return execute(
    schemas.retreatSchema,
    { ...formValues(form, ["activities", "staff"]), program },
    {
      message: created ? "Retreat created." : "Retreat saved.",
      catalogue: true,
      href: created ? (data) => `/admin/retreats/${data}` : undefined,
      write: (db, { id, activities, staff, price, ...value }) =>
        db.rpc("save_retreat", {
          p_id: id,
          p: { ...value, price_cents: price },
          p_activities: activities,
          p_staff: staff,
        }),
    },
  );
}

export async function addRetreatDate(form: FormData) {
  return execute(schemas.retreatDateSchema, formValues(form), {
    message: "Date added.",
    catalogue: true,
    write: (db, value) =>
      db.rpc("add_retreat_session", { p_program_id: value.program, p_starts_on: value.starts_on }),
  });
}

export async function cancelRetreatDate(form: FormData) {
  return execute(schemas.recordSchema, formValues(form), {
    message: "Date cancelled.",
    catalogue: true,
    write: (db, value) => db.rpc("cancel_retreat_session", { p_id: value.id }),
  });
}

export async function saveRetreatRequest(form: FormData) {
  return execute(schemas.requestSchema, formValues(form), {
    message: "Request saved.",
    write: (db, { id, proposal_price, ...value }) =>
      db
        .from("custom_retreat_requests")
        .update({ ...value, proposal_cents: proposal_price })
        .eq("id", id),
  });
}

// Settings -------------------------------------------------------------------

export async function saveSettings(form: FormData) {
  return execute(
    schemas.settingsSchema,
    { ...formValues(form), hours: readWeek(form) },
    {
      message: "Settings saved.",
      catalogue: true,
      write: (db, { hours, ...value }) => db.rpc("save_settings", { p: value, p_hours: hours }),
    },
  );
}
