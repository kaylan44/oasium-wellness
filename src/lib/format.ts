export const STUDIO_TIME_ZONE = "Asia/Makassar";

const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const studioFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: STUDIO_TIME_ZONE, ...options });

const day = studioFormat({ weekday: "long", day: "numeric", month: "long" });
const time = studioFormat({ hour: "2-digit", minute: "2-digit" });
const hour = studioFormat({ hour: "2-digit", hourCycle: "h23" });
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: STUDIO_TIME_ZONE });
const plainDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const formatPrice = (cents: number) => euros.format(cents / 100).replace(/\.00$/, "");
export const formatDay = (instant: string) => day.format(new Date(instant));
export const studioHour = (instant: string) => Number(hour.format(new Date(instant)));
export const formatTime = (instant: string) => time.format(new Date(instant));

/** Studio calendar day (YYYY-MM-DD) of an instant. */
export const studioDay = (instant: Date) => isoDay.format(instant);

/** Moves a calendar date (YYYY-MM-DD), whatever the time zone. */
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);

/** A real calendar date in YYYY-MM-DD form. */
export const isDate = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  addDays(value, 0) === value;

const shortDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const longDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});
export const formatShortDate = (date: string) => shortDate.format(new Date(date));
export const formatLongDate = (date: string) => longDate.format(new Date(date));

/** Range of calendar dates (YYYY-MM-DD), which have no time zone. */
export const formatDateRange = (start: string, end: string) =>
  plainDate.formatRange(new Date(start), new Date(end));

export const plural = (count: number, word: string, many = `${word}s`) =>
  `${count} ${count === 1 ? word : many}`;
