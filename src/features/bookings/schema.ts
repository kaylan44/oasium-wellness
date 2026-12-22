import { z } from "zod";

/** Shared by the form and the server, which always validates again. */
export const guestSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Use 80 characters at most."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(160, "Use 160 characters at most.")
    .pipe(z.email("Enter an address like name@example.com.")),
});
export type Guest = z.infer<typeof guestSchema>;

export const bookingTargetSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("class"), sessionId: z.uuid() }),
  z.object({
    type: z.literal("individual"),
    activity: z.string().max(100),
    startsAt: z.iso.datetime(),
    /** null: the studio assigns someone. */
    staff: z.string().max(100).nullable(),
  }),
]);
export type BookingTarget = z.infer<typeof bookingTargetSchema>;

export const bookingRequestSchema = z.object({
  guest: guestSchema,
  target: bookingTargetSchema,
  /** Created once per form, so a repeated submission returns the same booking. */
  key: z.uuid(),
});
export type BookingRequest = z.infer<typeof bookingRequestSchema>;
