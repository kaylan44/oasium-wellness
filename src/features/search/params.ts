import { addDays, isDate, studioHour } from "@/lib/format";

export const timesOfDay = [
  { value: "morning", name: "Morning", label: "Morning, before 12:00", from: 0, to: 12 },
  { value: "afternoon", name: "Afternoon", label: "Afternoon, 12:00 to 17:00", from: 12, to: 17 },
  { value: "evening", name: "Evening", label: "Evening, after 17:00", from: 17, to: 24 },
] as const;
export type TimeOfDay = (typeof timesOfDay)[number]["value"];

export type BookingSearch = {
  activity?: string;
  date?: string;
  time?: TimeOfDay;
  /** First day shown by the calendar when no date is chosen. */
  from?: string;
  /** Classes are shown as a calendar unless a list is asked for. */
  view?: "list";
};

type RawParams = Record<string, string | string[] | undefined>;

/** Reads the address bar. Anything unusable is ignored, past dates included. */
export function parseSearch(params: RawParams, today: string): BookingSearch {
  const time = timesOfDay.find((item) => item.value === params.time)?.value;
  return {
    activity: typeof params.activity === "string" && params.activity ? params.activity : undefined,
    date: isDate(params.date) && params.date >= today ? params.date : undefined,
    time,
    from: isDate(params.from) && params.from > today ? params.from : undefined,
    view: params.view === "list" ? "list" : undefined,
  };
}

export function searchHref({ activity, date, time, from, view }: BookingSearch) {
  const query = new URLSearchParams();
  if (activity) query.set("activity", activity);
  if (date) query.set("date", date);
  if (time) query.set("time", time);
  if (from) query.set("from", from);
  if (view) query.set("view", view);
  return `/book${query.size ? `?${query}` : ""}`;
}

const WINDOW = 7;
/** Same limit as the database setting for individual sessions. */
export const HORIZON_DAYS = 60;

/**
 * The seven days the calendar shows. Windows are counted from today, so picking
 * a day inside the current one never moves the others.
 */
export function calendarWindow({ date, from }: BookingSearch, today: string) {
  const wanted = Math.round((Date.parse(date ?? from ?? today) - Date.parse(today)) / 86_400_000);
  const start = Math.floor(Math.min(Math.max(wanted, 0), HORIZON_DAYS) / WINDOW) * WINDOW;
  return {
    days: Array.from({ length: WINDOW }, (_, offset) => addDays(today, start + offset)),
    previous: start > 0 ? addDays(today, start - WINDOW) : null,
    next: start + WINDOW <= HORIZON_DAYS ? addDays(today, start + WINDOW) : null,
  };
}

/** Whether something starting at this instant fits the wanted part of the studio day. */
export function startsDuring(instant: string, time?: TimeOfDay) {
  const range = timesOfDay.find((item) => item.value === time);
  if (!range) return true;
  const hour = studioHour(instant);
  return hour >= range.from && hour < range.to;
}
