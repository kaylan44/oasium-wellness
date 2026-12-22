import { z } from "zod";
import { guestSchema } from "@/features/bookings/schema";
import { isDate } from "@/lib/format";
import { optionalText, wholeNumber } from "@/lib/forms";

const date = z.string().refine(isDate, "Choose a date.");

export const retreatRequestSchema = guestSchema
  .extend({
    key: z.uuid(),
    /** Slug of a programme, or empty for a custom retreat. */
    program: z.string().max(100),
    start: date,
    end: date,
    participants: wholeNumber(1, 30),
    duration: wholeNumber(1, 30),
    categories: z.array(z.string().max(100)).max(20),
    notes: optionalText(600),
  })
  .superRefine((value, context) => {
    const days = (Date.parse(value.end) - Date.parse(value.start)) / 86_400_000 + 1;
    if (days < 1) {
      context.addIssue({ code: "custom", path: ["end"], message: "Choose a day after the earliest start." });
    } else if (days < value.duration) {
      context.addIssue({
        code: "custom",
        path: ["duration"],
        message: "This is longer than the dates you chose.",
      });
    }
  });

export const referencePattern = /^OR-[A-Z2-9]{8}$/;
