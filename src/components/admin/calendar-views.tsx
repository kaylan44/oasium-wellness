import Link from "next/link";
import { calendarHref, type CalendarParams } from "@/features/admin/calendar";
import type { AdminStaff, CalendarEntry } from "@/features/admin/queries";
import {
  formatLongDate,
  formatShortDate,
  formatTime,
  plural,
  studioInstant,
  weekdayOf,
  weekdays,
} from "@/lib/format";
import { linkClass } from "./parts";

const pages: Record<CalendarEntry["kind"], string> = {
  class: "/admin/calendar",
  individual: "/admin/bookings",
  retreat: "/admin/retreats",
  time_off: "/admin/staff",
};
const tones: Record<CalendarEntry["kind"], string> = {
  class: "border-mushroom bg-cream",
  individual: "border-taupe bg-sand",
  retreat: "border-cocoa bg-cocoa text-cream",
  time_off: "border-taupe border-dashed",
};
const allDay = (entry: CalendarEntry) => entry.kind === "retreat" || entry.kind === "time_off";
const isFull = (entry: CalendarEntry) => entry.capacity !== null && entry.booked === entry.capacity;

const onDay = (entries: CalendarEntry[], day: string) => {
  const start = Date.parse(studioInstant(day, "00:00"));
  return entries.filter(
    (entry) => Date.parse(entry.starts_at) < start + 86_400_000 && Date.parse(entry.ends_at) > start,
  );
};

/** One entry per retreat instead of one per person on it. */
function groupRetreats(entries: CalendarEntry[]) {
  const teams = new Map<string, CalendarEntry>();
  return entries.flatMap((entry) => {
    if (entry.kind !== "retreat") return entry;
    const key = `${entry.target_id}${entry.starts_at}`;
    const known = teams.get(key);
    if (known) {
      known.staff_name += `, ${entry.staff_name}`;
      return [];
    }
    const first = { ...entry };
    teams.set(key, first);
    return first;
  });
}

function EntryLink({ entry, compact }: { entry: CalendarEntry; compact?: boolean }) {
  const notes = [
    entry.capacity !== null && (isFull(entry) ? "Full" : `${entry.booked} of ${entry.capacity} booked`),
    entry.outside_hours && "Outside working hours",
  ].filter(Boolean);
  return (
    <Link
      href={`${pages[entry.kind]}/${entry.target_id}`}
      className={`rounded-soft hover:border-espresso block h-full overflow-hidden border text-xs leading-snug transition-colors ${tones[entry.kind]} ${compact ? "px-2 py-1" : "p-2"}`}
    >
      {!allDay(entry) && (
        <span className="tabular-nums">
          {formatTime(entry.starts_at)}
          {!compact && ` to ${formatTime(entry.ends_at)}`}{" "}
        </span>
      )}
      <span className={compact ? "" : "block text-sm"}>
        {entry.title}
        {compact && entry.kind === "time_off" && `, ${entry.staff_name}`}
      </span>
      {!compact && <span className="block">{entry.staff_name}</span>}
      {!compact && notes.length > 0 && (
        <span className={`block ${entry.outside_hours ? "text-clay-dark" : ""}`}>{notes.join(". ")}</span>
      )}
    </Link>
  );
}

/** The clock already tells the time here, so the title comes first and short sessions stay readable. */
function DayEntry({ entry }: { entry: CalendarEntry }) {
  const places =
    entry.capacity === null ? "" : isFull(entry) ? ", full" : `, ${entry.booked} of ${entry.capacity}`;
  return (
    <Link
      href={`${pages[entry.kind]}/${entry.target_id}`}
      className={`rounded-soft hover:border-espresso block h-full overflow-hidden border px-2 py-1 text-xs leading-tight transition-colors ${tones[entry.kind]}`}
    >
      {entry.title}
      {!allDay(entry) && (
        <span className="mt-0.5 block tabular-nums">
          {formatTime(entry.starts_at)}
          {places}
        </span>
      )}
      {entry.outside_hours && <span className="text-clay-dark block">Outside working hours</span>}
    </Link>
  );
}

function EntryList({ entries }: { entries: CalendarEntry[] }) {
  return (
    <ul className="space-y-1.5">
      {entries.map((entry) => (
        <li key={`${entry.kind}${entry.target_id}${entry.starts_at}${entry.staff_id}`}>
          <EntryLink entry={entry} />
        </li>
      ))}
    </ul>
  );
}

type ViewProps = { days: string[]; entries: CalendarEntry[]; params: CalendarParams; today: string };

/** Seven columns on large screens, one day after the other on small ones. */
export function WeekView({ days, entries, params, today }: ViewProps) {
  const grouped = groupRetreats(entries);
  return (
    <div className="border-taupe/60 grid border-t md:max-xl:grid-cols-2 xl:grid-cols-7 xl:border-l">
      {days.map((day) => {
        const items = onDay(grouped, day);
        return (
          <section
            key={day}
            aria-label={formatLongDate(day)}
            className={`border-taupe/60 min-w-0 border-b p-2 xl:border-r ${day === today ? "bg-sand/40" : ""}`}
          >
            <h2 className="mb-2 font-sans text-sm">
              <Link
                href={calendarHref({ ...params, view: "day", date: day })}
                className={`${linkClass} inline-block py-3`}
              >
                {formatShortDate(day)}
              </Link>
              {day === today && <span className="text-mushroom-dark ml-2">Today</span>}
            </h2>
            {items.length === 0 && <p className="text-mushroom-dark pb-2 text-xs">Nothing planned</p>}
            <EntryList entries={items} />
          </section>
        );
      })}
    </div>
  );
}

const SHOWN = 3;

export function MonthView({ days, entries, params, today }: ViewProps) {
  const grouped = groupRetreats(entries);
  const month = params.date.slice(0, 7);
  return (
    <>
      <div
        aria-hidden="true"
        className="text-mushroom-dark grid grid-cols-7 pb-2 text-center text-xs xl:text-left xl:text-sm"
      >
        {weekdays.map(({ name }) => (
          <span key={name} className="xl:pl-2">
            {name.slice(0, 3)}
          </span>
        ))}
      </div>
      <ol className="border-taupe/60 grid grid-cols-7 border-t border-l">
        {days.map((day) => {
          const items = onDay(grouped, day);
          return (
            <li
              key={day}
              className={`border-taupe/60 min-h-20 min-w-0 border-r border-b p-1 xl:min-h-36 xl:p-1.5 ${
                day === today ? "bg-sand/60" : ""
              }`}
            >
              <Link
                href={calendarHref({ ...params, view: "day", date: day })}
                aria-label={`${formatLongDate(day)}, ${plural(items.length, "entry", "entries")}`}
                className={`flex min-h-14 flex-col items-center justify-center text-sm xl:min-h-8 xl:items-start ${
                  day.startsWith(month) ? "" : "text-mushroom-dark"
                }`}
              >
                <span className="underline underline-offset-4">{Number(day.slice(8))}</span>
                <span className="text-mushroom-dark text-xs xl:hidden">
                  {items.length > 0 && items.length}
                </span>
              </Link>
              <ul className="hidden space-y-1 xl:block">
                {items.slice(0, SHOWN).map((entry) => (
                  <li key={`${entry.kind}${entry.target_id}${entry.starts_at}${entry.staff_id}`}>
                    <EntryLink entry={entry} compact />
                  </li>
                ))}
              </ul>
              {items.length > SHOWN && (
                <p className="text-mushroom-dark mt-1 hidden text-xs xl:block">{items.length - SHOWN} more</p>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

const HOUR_HEIGHT = 72;
const HOUR = 3_600_000;

/**
 * One column per person, against the clock: light where they work, darker where
 * they do not. Small screens list the same day per person.
 */
export function DayView({
  day,
  entries,
  staff,
  opening,
}: {
  day: string;
  entries: CalendarEntry[];
  staff: AdminStaff[];
  opening: { opens: string; closes: string } | undefined;
}) {
  const items = onDay(entries, day);
  const midnight = Date.parse(studioInstant(day, "00:00"));
  const hourOf = (instant: string) => (Date.parse(instant) - midnight) / HOUR;
  const clockHour = (time: string) => Number(time.slice(0, 2)) + Number(time.slice(3, 5)) / 60;
  const timed = items.filter((entry) => !allDay(entry));
  const start = Math.floor(
    Math.min(opening ? clockHour(opening.opens) : 8, ...timed.map((e) => hourOf(e.starts_at))),
  );
  const end = Math.ceil(
    Math.max(opening ? clockHour(opening.closes) : 18, ...timed.map((e) => hourOf(e.ends_at))),
  );
  const top = (hour: number) => (Math.min(Math.max(hour, start), end) - start) * HOUR_HEIGHT;
  const columns = staff.map((person) => ({
    person,
    entries: items.filter((entry) => entry.staff_id === person.id),
    hours: opening ? person.hours.find((rule) => rule.weekday === weekdayOf(day)) : undefined,
  }));
  const availability = ({ hours, entries: own }: (typeof columns)[number]) => {
    if (own.some((entry) => entry.kind === "time_off")) return "Time off";
    return hours ? `${hours.start_time.slice(0, 5)} to ${hours.end_time.slice(0, 5)}` : "Not working";
  };

  return (
    <>
      {!opening && <p className="mb-4 text-sm">The studio is closed on this day.</p>}
      <ul className="border-taupe/60 border-t xl:hidden">
        {columns.map((column) => (
          <li key={column.person.id} className="border-taupe/60 border-b py-4">
            <p className="mb-2 flex justify-between gap-4 text-sm">
              {column.person.name}
              <span className="text-mushroom-dark tabular-nums">{availability(column)}</span>
            </p>
            <EntryList entries={column.entries.map((entry) => ({ ...entry, staff_name: "" }))} />
          </li>
        ))}
      </ul>
      <div className="border-taupe/60 hidden border-t border-l xl:flex">
        <div className="border-taupe/60 w-14 shrink-0 border-r border-b">
          <div className="h-20" />
          <div className="relative" style={{ height: (end - start) * HOUR_HEIGHT }}>
            {Array.from({ length: end - start }, (_, index) => (
              <span
                key={index}
                className="text-mushroom-dark absolute right-2 text-xs tabular-nums"
                style={{ top: index * HOUR_HEIGHT + 2 }}
              >
                {String(start + index).padStart(2, "0")}:00
              </span>
            ))}
          </div>
        </div>
        {columns.map((column) => (
          <section
            key={column.person.id}
            aria-label={column.person.name}
            className="border-taupe/60 min-w-0 flex-1 border-r border-b"
          >
            <div className="h-20 overflow-hidden p-2 text-xs">
              <Link href={`/admin/staff/${column.person.id}`} className={`${linkClass} text-sm`}>
                {column.person.name}
              </Link>
              <p className="text-mushroom-dark tabular-nums">{availability(column)}</p>
            </div>
            <div className="bg-sand relative" style={{ height: (end - start) * HOUR_HEIGHT }}>
              {column.hours && (
                <div
                  className="bg-ivory absolute inset-x-0"
                  style={{
                    top: top(clockHour(column.hours.start_time)),
                    height: top(clockHour(column.hours.end_time)) - top(clockHour(column.hours.start_time)),
                  }}
                />
              )}
              {Array.from({ length: end - start }, (_, index) => (
                <div
                  key={index}
                  className="border-taupe/40 absolute inset-x-0 border-t"
                  style={{ top: index * HOUR_HEIGHT }}
                />
              ))}
              {column.entries.map((entry) => {
                const from = top(hourOf(entry.starts_at));
                return (
                  <div
                    key={`${entry.kind}${entry.target_id}${entry.starts_at}`}
                    className={`absolute inset-x-1 ${entry.kind === "time_off" ? "bg-sand" : ""}`}
                    style={{ top: from + 1, height: top(hourOf(entry.ends_at)) - from - 2 }}
                  >
                    <DayEntry entry={entry} />
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
