import { z } from "zod";

/** Plain object from a form. Names in `lists` keep every value, the others only one. */
export function formValues(form: FormData, lists: string[] = []): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const [name, value] of form) if (typeof value === "string") values[name] = value;
  for (const name of lists) values[name] = form.getAll(name);
  return values;
}

/** First problem of each field, by input name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return fields;
}

export const text = (max: number, min = 1) =>
  z
    .string()
    .trim()
    .min(min, min > 1 ? `Enter at least ${min} characters.` : "Fill in this field.")
    .max(max, `Use ${max} characters at most.`);
export const optionalText = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters at most.`).default("");

export const wholeNumber = (min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,6}$/, "Enter a whole number.")
    .transform(Number)
    .refine((value) => value >= min && value <= max, `Enter a number from ${min} to ${max}.`);

/** US dollars as typed, for example 18 or 18.50, stored as cents. */
export const dollars = z
  .string()
  .trim()
  .regex(/^\d{1,5}([.,]\d{1,2})?$/, "Enter an amount in US dollars, like 18 or 18.50.")
  .transform((value) => Math.round(Number(value.replace(",", ".")) * 100))
  .refine((cents) => cents <= 1_000_000, "Enter $10,000 at most.");
export const toDollars = (cents: number) => (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));

/** Comma-separated words, as a list. */
export const wordList = z
  .string()
  .default("")
  .transform((value) => [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ])
  .pipe(z.array(z.string().max(80, "Use 80 characters at most for each.")).max(10, "Enter 10 at most."));

export const checkbox = z
  .literal("on")
  .optional()
  .transform((value) => value === "on");

export const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time.");

/** Reads the weekly hours fields: one checkbox and two times per weekday. */
export function readWeek(form: FormData) {
  return Array.from({ length: 7 }, (_, weekday) => weekday)
    .filter((weekday) => form.get(`open-${weekday}`) === "on")
    .map((weekday) => ({
      weekday,
      start: form.get(`start-${weekday}`),
      end: form.get(`end-${weekday}`),
    }));
}
export const week = z.array(
  z
    .object({ weekday: z.number(), start: clock, end: clock })
    .refine((day) => day.start < day.end, "Each day must end after it starts."),
);
