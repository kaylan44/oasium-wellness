import Link from "next/link";
import {
  calendarWindow,
  searchHref,
  startsDuring,
  timesOfDay,
  type BookingSearch,
} from "@/features/search/params";
import { getUpcomingSessions, type UpcomingSession } from "@/features/sessions/queries";
import { formatDateRange, formatLongDate, formatTime, plural, studioDay } from "@/lib/format";

type Props = { search: BookingSearch; today: string; horizonDays: number; empty: React.ReactNode };

/**
 * Seven days of classes, one column per day and one band per part of the day.
 * Small screens show one day at a time, chosen from the strip above.
 */
export async function ClassCalendar({ search, today, horizonDays, empty }: Props) {
  const { days, previous, next } = calendarWindow(search, today, horizonDays);
  const sessions = await getUpcomingSessions({
    activity: search.activity,
    time: search.time,
    date: days[0],
    days: days.length,
    limit: 200,
  });
  const byDay = new Map(days.map((day) => [day, [] as UpcomingSession[]]));
  for (const session of sessions) byDay.get(studioDay(new Date(session.starts_at)))?.push(session);
  const shown = search.date ?? days.find((day) => byDay.get(day)!.length > 0) ?? days[0];
  const parts = timesOfDay.filter((part) => !search.time || part.value === search.time);
  const moveTo = (from: string) => searchHref({ ...search, date: undefined, from });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <p className="font-serif text-2xl">{formatDateRange(days[0], days[days.length - 1])}</p>
        <nav aria-label="Calendar" className="flex gap-6 text-sm">
          {previous && (
            <Link href={moveTo(previous)} scroll={false} className="py-3 underline underline-offset-4">
              Previous 7 days
            </Link>
          )}
          {next && (
            <Link href={moveTo(next)} scroll={false} className="py-3 underline underline-offset-4">
              Next 7 days
            </Link>
          )}
        </nav>
      </div>

      {sessions.length === 0 ? (
        <div className="mt-4">{empty}</div>
      ) : (
        <>
          <nav aria-label="Day" className="mt-3 xl:hidden">
            <ul className="grid grid-cols-7 gap-1">
              {days.map((day) => (
                <li key={day}>
                  <Link
                    href={searchHref({ ...search, date: day, from: undefined })}
                    scroll={false}
                    aria-label={`${formatLongDate(day)}, ${plural(byDay.get(day)!.length, "class", "classes")}`}
                    aria-current={day === shown ? "date" : undefined}
                    className={`rounded-soft flex min-h-14 flex-col items-center justify-center border text-xs ${
                      day === shown
                        ? "border-espresso bg-espresso text-cream"
                        : byDay.get(day)!.length > 0
                          ? "border-taupe"
                          : "text-mushroom-dark border-transparent"
                    }`}
                  >
                    <DayLabel day={day} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-taupe mt-5 grid border-t xl:mt-4 xl:grid-cols-[5.5rem_repeat(7,minmax(0,1fr))] xl:grid-rows-[auto_repeat(3,auto)] xl:border-l">
            <div className="border-taupe hidden border-r xl:row-span-4 xl:grid xl:grid-rows-subgrid">
              <span className="border-taupe border-b" />
              {parts.map((part) => (
                <span key={part.value} className="border-taupe text-mushroom-dark border-b px-3 py-4 text-sm">
                  {part.name}
                </span>
              ))}
            </div>
            {days.map((day) => (
              <section
                key={day}
                aria-label={formatLongDate(day)}
                className={`border-taupe xl:row-span-4 xl:grid xl:grid-cols-[minmax(0,1fr)] xl:grid-rows-subgrid xl:border-r ${
                  day === shown ? "" : "max-xl:hidden"
                } ${day === search.date ? "xl:bg-sand/60" : ""}`}
              >
                <h4 className="border-taupe border-b py-4 text-xl xl:hidden">{formatLongDate(day)}</h4>
                <p
                  aria-hidden="true"
                  className="border-taupe hidden flex-col items-center border-b py-3 text-sm xl:flex"
                >
                  <DayLabel day={day} />
                </p>
                {byDay.get(day)!.length === 0 && (
                  <p className="text-mushroom-dark border-taupe border-b py-6 xl:hidden">
                    No class on this day.
                  </p>
                )}
                {parts.map((part) => (
                  <ul
                    key={part.value}
                    className="xl:border-taupe grid content-start gap-2 max-xl:pt-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)] empty:hidden xl:border-b xl:p-1.5 xl:empty:grid"
                  >
                    {byDay
                      .get(day)!
                      .filter((session) => startsDuring(session.starts_at, part.value))
                      .map((session) => (
                        <li key={session.id}>
                          <ClassCard session={session} day={day} />
                        </li>
                      ))}
                  </ul>
                ))}
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function DayLabel({ day }: { day: string }) {
  const date = new Date(day);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(date);
  return (
    <>
      <span>{format({ weekday: "short" })}</span>
      <span className="font-serif text-2xl leading-tight">{format({ day: "numeric" })}</span>
    </>
  );
}

function ClassCard({ session, day }: { session: UpcomingSession; day: string }) {
  const time = formatTime(session.starts_at);
  const full = session.remaining === 0;
  const places = full ? "Fully booked" : `${plural(session.remaining, "place")} left`;
  const content = (
    <>
      <span className="block text-sm tabular-nums">
        {time} to {formatTime(session.ends_at)}
      </span>
      <span className="mt-0.5 block font-serif text-xl leading-tight">{session.activity.name}</span>
      <span className="mt-1 block text-xs">{session.staff.name}</span>
      <span className="mt-1 block text-xs">{places}</span>
    </>
  );
  if (full)
    return (
      <div className="text-mushroom-dark border-taupe/60 rounded-soft border border-dashed p-3">
        {content}
      </div>
    );
  return (
    <Link
      href={`/book/class/${session.id}`}
      prefetch={false}
      aria-label={`Book ${session.activity.name}, ${formatLongDate(day)} at ${time} with ${session.staff.name}, ${places}`}
      className="bg-cream border-mushroom/70 rounded-soft hover:bg-espresso hover:text-cream block border p-3 transition-colors"
    >
      {content}
    </Link>
  );
}
