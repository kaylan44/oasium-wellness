import { z } from "zod";
import { guestSchema } from "@/features/bookings/schema";
import { isDate } from "@/lib/format";
import { checkbox, clock, dollars, optionalText, text, week, wholeNumber, wordList } from "@/lib/forms";
import { photos } from "@/lib/photos";

export const id = z.uuid("Choose an option.");
const ids = z.array(id).max(100);
/** Empty when creating. */
const recordId = z
  .union([z.uuid(), z.literal("")])
  .optional()
  .transform((value) => value || null);
const date = z.string().refine(isDate, "Choose a date.");
const image = z
  .string()
  .default("")
  .refine((value) => value === "" || value in photos, "Choose an image from the library.")
  .transform((value) => value || null);

export const bookingStatuses = ["confirmed", "cancelled", "completed", "no_show"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export const requestStatuses = ["new", "in_review", "proposal_sent", "accepted", "rejected"] as const;
export type RequestStatus = (typeof requestStatuses)[number];

export const statusLabels: Record<BookingStatus | RequestStatus, string> = {
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
  no_show: "No-show",
  new: "New",
  in_review: "In review",
  proposal_sent: "Proposal sent",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const recordSchema = z.object({ id });
export const bookingStatusSchema = z.object({ id, status: z.enum(bookingStatuses) });
export const moveClassSchema = z.object({ id, session: id });
export const moveAppointmentSchema = z.object({ id, staff: id, date, time: clock });

/** `target` is a class ("class:id") or the start of an individual session ("slot:instant"). */
export const newBookingSchema = guestSchema.extend({
  key: z.uuid(),
  activity: id,
  target: z
    .string("Choose a time.")
    .regex(/^(class|slot):/)
    .transform((value) => {
      const [type, ...rest] = value.split(":");
      return { type, value: rest.join(":") };
    })
    .refine(
      ({ type, value }) => (type === "class" ? z.uuid() : z.iso.datetime()).safeParse(value).success,
      "Choose a time.",
    ),
  staff: recordId,
});

export const classSessionSchema = z.object({
  id: recordId,
  activity: id,
  staff: id,
  date,
  time: clock,
  capacity: wholeNumber(1, 100),
  price: dollars,
});

export const activitySchema = z
  .object({
    id: recordId,
    name: text(80, 2),
    category: text(100),
    summary: text(200),
    description: text(2000),
    image,
    format: z.enum(["group", "individual"]),
    level: optionalText(40).transform((value) => value || null),
    duration: wholeNumber(15, 240),
    price: dollars,
    capacity: z.string().trim().default(""),
    active: checkbox,
    staff: ids,
  })
  .transform((value, context) => {
    if (value.format === "individual") return { ...value, capacity: null };
    const capacity = wholeNumber(1, 100).safeParse(value.capacity);
    if (capacity.success) return { ...value, capacity: capacity.data };
    context.addIssue({ code: "custom", path: ["capacity"], message: "Enter a number from 1 to 100." });
    return z.NEVER;
  });

export const reorderSchema = z.object({ id, direction: z.enum(["up", "down"]) });

export const staffSchema = z.object({
  id: recordId,
  name: text(80, 2),
  role: text(80),
  bio: text(2000),
  specialties: wordList,
  certifications: wordList,
  languages: wordList,
  active: checkbox,
  activities: ids,
  hours: week,
});

export const timeOffSchema = z
  .object({ staff: id, first: date, last: date, reason: optionalText(120) })
  .refine((value) => value.last >= value.first, {
    path: ["last"],
    message: "Choose a day after the first one.",
  });

export const retreatSchema = z.object({
  id: recordId,
  name: text(80, 2),
  summary: text(200),
  description: text(2000),
  image,
  price: dollars,
  group_size: wholeNumber(1, 100),
  active: checkbox,
  activities: ids,
  staff: ids,
  program: z
    .array(z.object({ title: text(80), description: text(400) }), "Add at least one day.")
    .min(1, "Add at least one day.")
    .max(30, "Use 30 days at most."),
});
export const retreatDateSchema = z.object({ program: id, starts_on: date });

export const requestSchema = z.object({
  id,
  status: z.enum(requestStatuses),
  internal_notes: optionalText(1000),
  proposal: optionalText(1000),
  proposal_price: z
    .string()
    .trim()
    .default("")
    .pipe(
      z.union([z.literal("").transform(() => null), dollars], "Enter an amount in US dollars, like 1180."),
    ),
});

export const settingsSchema = z.object({
  name: text(80, 2),
  address: text(200),
  phone: text(40),
  email: z.string().trim().max(160).pipe(z.email("Enter an address like name@example.com.")),
  lead_time_minutes: wholeNumber(0, 10080),
  horizon_days: wholeNumber(1, 365),
  buffer_minutes: wholeNumber(0, 120),
  cancellation_policy: text(1000),
  hours: week,
});
