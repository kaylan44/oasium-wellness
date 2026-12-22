"use server";

import { z } from "zod";
import { allowWrite } from "@/lib/rate-limit";
import { createServerClient } from "@/lib/supabase/server";
import { bookingFailure, isKnownBookingError, type BookingFailure } from "./errors";
import { bookingRequestSchema, type BookingRequest } from "./schema";

export type BookingResult = { ok: true; id: string } | BookingFailure;

/**
 * Creates a booking with its simulated payment, in one database transaction.
 * Price, availability and qualifications are decided there: the browser only
 * says what it wants.
 */
export async function createBooking(input: BookingRequest): Promise<BookingResult> {
  const parsed = bookingRequestSchema.safeParse(input);
  if (!parsed.success) return bookingFailure("INVALID");

  try {
    // Every call is a network round trip: run the independent ones together.
    const [allowed, book] = await Promise.all([allowWrite("booking"), prepareBooking(parsed.data)]);
    if (!allowed) return bookingFailure("RATE_LIMITED");
    const { data, error } = await book();
    if (error) {
      if (!isKnownBookingError(error.message)) console.error("Booking failed", error);
      return bookingFailure(error.message);
    }
    return { ok: true, id: z.uuid().parse(data) };
  } catch (error) {
    console.error("Booking failed", error);
    return bookingFailure("UNKNOWN");
  }
}

type BookingCall = () => PromiseLike<{ data: unknown; error: { message: string } | null }>;

/** Resolves names to ids, and returns the call that books. Writes nothing itself. */
async function prepareBooking({ guest, target, key }: BookingRequest): Promise<BookingCall> {
  const db = createServerClient();
  const common = { p_name: guest.name, p_email: guest.email, p_key: key };
  if (target.type === "class") {
    return () => db.rpc("book_class", { p_session_id: target.sessionId, ...common });
  }

  const [activity, staff] = await Promise.all([
    db.from("activities").select("id").eq("slug", target.activity).maybeSingle(),
    target.staff ? db.from("staff_profiles").select("id").eq("slug", target.staff).maybeSingle() : null,
  ]);
  const refuse = (message: string) => async () => ({ data: null, error: { message } });
  const lookupError = activity.error ?? staff?.error;
  if (lookupError) return refuse(lookupError.message);
  if (!activity.data) return refuse("ACTIVITY_UNAVAILABLE");
  // Never fall back to automatic assignment when the chosen person is unknown.
  if (target.staff && !staff?.data) return refuse("STAFF_NOT_QUALIFIED");
  const params = {
    p_activity_id: activity.data.id,
    p_starts_at: target.startsAt,
    p_staff_id: staff?.data?.id ?? null,
    ...common,
  };
  return () => db.rpc("book_appointment", params);
}
