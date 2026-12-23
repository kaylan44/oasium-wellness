export const STUDIO_TIME_ZONE = "Asia/Singapore";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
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

export const formatPrice = (cents: number) => dollars.format(cents / 100).replace(/\.00$/, "");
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

const instant = studioFormat({
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
/** Day and time together, in studio time. */
export const formatInstant = (value: string) => instant.format(new Date(value));

/** The instant of a studio date (YYYY-MM-DD) and time (HH:MM). Singapore has no daylight saving. */
export const studioInstant = (date: string, time: string) =>
  new Date(`${date}T${time.slice(0, 5)}:00+08:00`).toISOString();

/** 0 is Sunday, as in the database. Weeks are shown from Monday. */
export const weekdays = [
  { value: 1, name: "Monday" },
  { value: 2, name: "Tuesday" },
  { value: 3, name: "Wednesday" },
  { value: 4, name: "Thursday" },
  { value: 5, name: "Friday" },
  { value: 6, name: "Saturday" },
  { value: 0, name: "Sunday" },
];
export const weekdayOf = (date: string) => new Date(date).getUTCDay();
export const mondayOf = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7));

type OpeningDay = { weekday: number; opens: string; closes: string };

/** For example "Monday to Saturday, 07:00 to 20:00". Closed days are left out. */
export function formatOpeningHours(days: OpeningDay[]): string[] {
  const groups: { first: string; last: string; hours: string; end: number }[] = [];
  weekdays.forEach(({ value, name }, position) => {
    const day = days.find((item) => item.weekday === value);
    if (!day) return;
    const hours = `${day.opens.slice(0, 5)} to ${day.closes.slice(0, 5)}`;
    const group = groups.at(-1);
    if (group && group.hours === hours && group.end === position - 1) {
      group.last = name;
      group.end = position;
    } else groups.push({ first: name, last: name, hours, end: position });
  });
  return groups.map(
    ({ first, last, hours }) => `${first === last ? first : `${first} to ${last}`}, ${hours}`,
  );
}

const month = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
export const formatMonth = (date: string) => month.format(new Date(date));
