import { addDays, isDate, mondayOf } from "@/lib/format";

export const views = ["day", "week", "month"] as const;
export type View = (typeof views)[number];
export const kinds = {
  class: "Classes",
  individual: "Individual sessions",
  retreat: "Retreats",
  time_off: "Time off",
} as const;
export type Kind = keyof typeof kinds;

export type CalendarParams = { view: View; date: string; activity?: string; staff?: string; kind?: Kind };
type RawParams = Record<string, string | string[] | undefined>;
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Reads the address bar. Anything unusable falls back to this week, unfiltered. */
export function parseCalendar(params: RawParams, today: string): CalendarParams {
  const option = (name: string) => {
    const value = params[name];
    return typeof value === "string" && uuid.test(value) ? value : undefined;
  };
  return {
    view: views.find((view) => view === params.view) ?? "week",
    date: isDate(params.date) ? params.date : today,
    activity: option("activity"),
    staff: option("staff"),
    kind: (Object.keys(kinds) as Kind[]).find((kind) => kind === params.kind),
  };
}

export function calendarHref(params: CalendarParams) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) if (value) query.set(name, value);
  return `/admin/calendar?${query}`;
}

const firstOfMonth = (date: string) => `${date.slice(0, 7)}-01`;
const shiftMonth = (date: string, months: number) => {
  const first = new Date(firstOfMonth(date));
  first.setUTCMonth(first.getUTCMonth() + months);
  return first.toISOString().slice(0, 10);
};

/** Days on screen, and where the previous and next links go. */
export function calendarRange({ view, date }: Pick<CalendarParams, "view" | "date">) {
  if (view === "month") {
    const start = mondayOf(firstOfMonth(date));
    const end = addDays(mondayOf(addDays(shiftMonth(date, 1), -1)), 6);
    const length = (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;
    return { days: listDays(start, length), previous: shiftMonth(date, -1), next: shiftMonth(date, 1) };
  }
  const length = view === "day" ? 1 : 7;
  const start = view === "day" ? date : mondayOf(date);
  return { days: listDays(start, length), previous: addDays(date, -length), next: addDays(date, length) };
}

const listDays = (start: string, length: number) =>
  Array.from({ length }, (_, offset) => addDays(start, offset));
