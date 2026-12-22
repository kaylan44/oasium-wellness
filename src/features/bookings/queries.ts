import "server-only";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";

const link = z.object({ slug: z.string(), name: z.string() });
const status = z.enum(["confirmed", "cancelled", "completed", "no_show"]);
const classRow = z.object({
  reference: z.string(),
  status,
  price_cents: z.number(),
  session: z.object({ starts_at: z.string(), ends_at: z.string(), activity: link, staff: link }),
});
const appointmentRow = z.object({
  reference: z.string(),
  status,
  price_cents: z.number(),
  starts_at: z.string(),
  ends_at: z.string(),
  activity: link,
  staff: link,
});
export type Confirmation = z.infer<typeof appointmentRow>;

/**
 * What the confirmation page shows. Deliberately without the guest's name or
 * email: the page has no login, only an unguessable address.
 */
export async function getConfirmation(id: string): Promise<Confirmation | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const db = createServerClient();
  const [booking, appointment] = await Promise.all([
    db
      .from("class_bookings")
      .select(
        `reference, status, price_cents,
         session:class_sessions(starts_at, ends_at, activity:activities(slug, name), staff:staff_profiles(slug, name))`,
      )
      .eq("id", id)
      .maybeSingle(),
    db
      .from("individual_appointments")
      .select(
        `reference, status, price_cents, starts_at, ends_at,
         activity:activities(slug, name), staff:staff_profiles(slug, name)`,
      )
      .eq("id", id)
      .maybeSingle(),
  ]);
  const error = booking.error ?? appointment.error;
  if (error) throw new Error(`Loading the booking failed: ${error.message}`);
  if (booking.data) {
    const { session, ...rest } = classRow.parse(booking.data);
    return { ...rest, ...session };
  }
  return appointment.data ? appointmentRow.parse(appointment.data) : null;
}
