import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClassCalendar } from "@/components/booking/class-calendar";
import { SearchBar } from "@/components/booking/search-bar";
import { SlotLinks } from "@/components/booking/slot-links";
import { FilterLink } from "@/components/public/filter-link";
import { SessionList, SessionListFallback } from "@/components/public/session-list";
import { PageHeader } from "@/components/public/page-header";
import { getActivities, getStudio, type Activity } from "@/features/catalogue/queries";
import { parseSearch, searchHref, startsDuring, type BookingSearch } from "@/features/search/params";
import { getAvailability } from "@/features/sessions/queries";
import { formatLongDate, formatPrice, formatShortDate, studioDay } from "@/lib/format";

export const metadata: Metadata = {
  title: "Book a Session",
  description: "Book a group class or an individual session at Oasium Wellness.",
};

type Props = PageProps<"/book">;
const linkClass = "text-clay-dark inline-block py-2 underline underline-offset-4";

async function Results({ searchParams }: Pick<Props, "searchParams">) {
  await connection();
  const [params, activities, studio] = await Promise.all([searchParams, getActivities(), getStudio()]);
  const today = studioDay(new Date());
  const parsed = parseSearch(params, today);
  const selected = activities.find((item) => item.slug === parsed.activity);
  const search: BookingSearch = { ...parsed, activity: selected?.slug };
  const individual = selected ? [selected] : activities.filter((item) => item.format === "individual");
  const key = searchHref(search);

  return (
    <>
      <SearchBar key={key} activities={activities} horizonDays={studio.horizon_days} search={search} />
      <h2 className="text-title mt-16">
        {selected?.name ?? "All sessions"}
        {search.date && (
          <span className="text-mushroom-dark block text-2xl">{formatLongDate(search.date)}</span>
        )}
      </h2>
      {selected?.format !== "individual" && (
        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-3xl">{selected ? "Upcoming classes" : "Group classes"}</h3>
            <nav aria-label="Class view" className="flex gap-2">
              <FilterLink href={searchHref({ ...search, view: undefined })} active={!search.view}>
                Calendar
              </FilterLink>
              <FilterLink href={searchHref({ ...search, view: "list" })} active={search.view === "list"}>
                List
              </FilterLink>
            </nav>
          </div>
          <Suspense key={key} fallback={<SessionListFallback rows={4} />}>
            {search.view === "list" ? (
              <SessionList
                activity={search.activity}
                date={search.date}
                time={search.time}
                limit={20}
                empty={<NothingFound search={search} />}
              />
            ) : (
              <ClassCalendar
                search={search}
                today={today}
                horizonDays={studio.horizon_days}
                empty={<NothingFound search={search} />}
              />
            )}
          </Suspense>
        </section>
      )}
      {selected?.format !== "group" && (
        <section className="mt-14">
          {!selected && <h3 className="mb-5 text-3xl">Individual sessions</h3>}
          <Suspense key={key} fallback={<SessionListFallback rows={selected ? 3 : individual.length} />}>
            <IndividualSessions activities={individual} search={search} today={today} />
          </Suspense>
        </section>
      )}
    </>
  );
}

function NothingFound({ search }: { search: BookingSearch }) {
  const narrowed = search.date || search.time || search.from;
  return (
    <div className="border-taupe border-y py-7">
      <p>{narrowed ? "Nothing is free for this choice." : "Nothing is scheduled at the moment."}</p>
      {narrowed && (
        <Link href={searchHref({ activity: search.activity, view: search.view })} className={linkClass}>
          Show the next available dates
        </Link>
      )}
    </div>
  );
}

/** With a date: free times that day. For one activity: its next days. Otherwise: the list to choose from. */
async function IndividualSessions(props: { activities: Activity[]; search: BookingSearch; today: string }) {
  const { activities, search, today } = props;
  if (!search.date && !search.activity) return <ActivityLinks activities={activities} />;

  const found = await Promise.all(
    activities.map(async (activity) => ({
      activity,
      days: (
        await getAvailability({
          activity: activity.slug,
          from: search.date ?? today,
          days: search.date ? 1 : 7,
        })
      )
        .map((day) => ({ ...day, slots: day.slots.filter((slot) => startsDuring(slot, search.time)) }))
        .filter((day) => day.slots.length > 0),
    })),
  );
  const rows = found.flatMap(({ activity, days }) => days.map((day) => ({ activity, ...day })));

  return (
    <>
      {rows.length === 0 ? (
        <NothingFound search={search} />
      ) : (
        <ul className="border-taupe border-t">
          {rows.map(({ activity, date, slots }) => (
            <li
              key={activity.slug + date}
              className="border-taupe grid gap-4 border-b py-6 md:grid-cols-[17rem_1fr] md:gap-8"
            >
              <div>
                <p className="font-serif text-2xl">
                  {search.activity ? formatShortDate(date) : activity.name}
                </p>
                <p className="text-mushroom-dark text-sm tabular-nums">
                  {activity.duration_minutes} min, {formatPrice(activity.price_cents)}
                </p>
              </div>
              <SlotLinks activity={activity.slug} date={date} slots={slots} />
            </li>
          ))}
        </ul>
      )}
      {search.activity && (
        <Link
          href={`/book/session/${search.activity}${search.date ? `?from=${search.date}` : ""}`}
          className={`${linkClass} mt-4`}
        >
          Choose who you see, or look at other weeks
        </Link>
      )}
    </>
  );
}

function ActivityLinks({ activities }: { activities: Activity[] }) {
  return (
    <ul className="border-taupe border-t">
      {activities.map((item) => (
        <li key={item.slug} className="border-taupe border-b">
          <Link
            href={`/book/session/${item.slug}`}
            className="hover:bg-sand/50 grid gap-1 py-5 transition-colors md:grid-cols-[1.2fr_1.5fr_8rem] md:items-baseline md:gap-8"
          >
            <span className="font-serif text-2xl underline decoration-1 underline-offset-4">{item.name}</span>
            <span className="text-cocoa">{item.summary}</span>
            <span className="text-sm tabular-nums md:text-right">
              {item.duration_minutes} min, {formatPrice(item.price_cents)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function BookPage({ searchParams }: Props) {
  const [activities, studio] = await Promise.all([getActivities(), getStudio()]);
  return (
    <>
      <PageHeader
        tone="forest"
        title="Book a session"
        intro="Choose a class or a private session. All times are Singapore time."
        compact
      />
      <div className="shell py-10 md:py-16">
        <Suspense fallback={<SearchBar activities={activities} horizonDays={studio.horizon_days} />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
