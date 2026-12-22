export const STUDIO_TIME_ZONE = "Asia/Makassar";

const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const studioFormat = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: STUDIO_TIME_ZONE, ...options });

const day = studioFormat({ weekday: "long", day: "numeric", month: "long" });
const time = studioFormat({ hour: "2-digit", minute: "2-digit" });
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: STUDIO_TIME_ZONE });
const plainDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export const formatPrice = (cents: number) => euros.format(cents / 100).replace(/\.00$/, "");
export const formatDay = (instant: string) => day.format(new Date(instant));
export const formatTime = (instant: string) => time.format(new Date(instant));

/** Studio calendar day (YYYY-MM-DD) of an instant, some days later if asked. */
export const studioDay = (instant: Date, addDays = 0) =>
  isoDay.format(new Date(instant.getTime() + addDays * 86_400_000));

/** Range of calendar dates (YYYY-MM-DD), which have no time zone. */
export const formatDateRange = (start: string, end: string) =>
  plainDate.formatRange(new Date(start), new Date(end));

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
