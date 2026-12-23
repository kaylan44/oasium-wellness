import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { DayView, MonthView, WeekView } from "@/components/admin/calendar-views";
import { FilterSelect, linkClass, Loader, PageHeader, PrimaryLink } from "@/components/admin/parts";
import { FilterLink } from "@/components/public/filter-link";
import { secondaryButton } from "@/components/ui/button-styles";
import { calendarHref, calendarRange, kinds, parseCalendar, views } from "@/features/admin/calendar";
import { getAdminActivities, getAdminStaff, getCalendarEntries } from "@/features/admin/queries";
import { getStudio } from "@/features/catalogue/queries";
import { formatDateRange, formatLongDate, formatMonth, plural, studioDay, weekdayOf } from "@/lib/format";

export const metadata: Metadata = { title: "Calendar" };

type Props = PageProps<"/admin/calendar">;
const labels = { day: "Day", week: "Week", month: "Month" };

async function Calendar({ searchParams }: Pick<Props, "searchParams">) {
  const raw = await searchParams;
  const [activities, staff, studio] = await Promise.all([getAdminActivities(), getAdminStaff(), getStudio()]);
  const today = studioDay(new Date());
  const params = parseCalendar(raw, today);
  const { days, previous, next } = calendarRange(params);
  const entries = await getCalendarEntries({ ...params, from: days[0], days: days.length });
  const title = {
    day: formatLongDate(params.date),
    week: formatDateRange(days[0], days[days.length - 1]),
    month: formatMonth(params.date),
  }[params.view];
  const people = staff.filter(
    (person) =>
      (!params.staff || person.id === params.staff) &&
      (person.active || entries.some((entry) => entry.staff_id === person.id)),
  );

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="View" className="flex gap-2">
          {views.map((view) => (
            <FilterLink key={view} href={calendarHref({ ...params, view })} active={view === params.view}>
              {labels[view]}
            </FilterLink>
          ))}
        </nav>
        <nav aria-label="Dates" className="flex gap-6 text-sm">
          {[
            { label: "Previous", date: previous },
            { label: "Today", date: today },
            { label: "Next", date: next },
          ].map((item) => (
            <Link
              key={item.label}
              href={calendarHref({ ...params, date: item.date })}
              scroll={false}
              className={`${linkClass} py-3`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <Form
        key={calendarHref(params)}
        action="/admin/calendar"
        role="search"
        aria-label="Filter the calendar"
        className="mb-6 grid grid-cols-2 items-end gap-3 md:grid-cols-4"
      >
        <input type="hidden" name="view" value={params.view} />
        <input type="hidden" name="date" value={params.date} />
        <FilterSelect
          label="Activity"
          name="activity"
          value={params.activity}
          any="Any activity"
          options={activities.map((item) => ({ value: item.id, label: item.name }))}
        />
        <FilterSelect
          label="Staff"
          name="staff"
          value={params.staff}
          any="Everyone"
          options={staff.map((item) => ({ value: item.id, label: item.name }))}
        />
        <FilterSelect
          label="Type"
          name="kind"
          value={params.kind}
          any="Everything"
          options={Object.entries(kinds).map(([value, label]) => ({ value, label }))}
        />
        <button type="submit" className={secondaryButton}>
          Apply filters
        </button>
      </Form>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="font-serif text-3xl">{title}</p>
        <p className="text-mushroom-dark text-sm">
          {plural(entries.length, "entry", "entries")}, Singapore time
        </p>
      </div>
      {params.view === "day" && (
        <DayView
          day={params.date}
          entries={entries}
          staff={people}
          opening={studio.hours.find((day) => day.weekday === weekdayOf(params.date))}
        />
      )}
      {params.view === "week" && <WeekView days={days} entries={entries} params={params} today={today} />}
      {params.view === "month" && <MonthView days={days} entries={entries} params={params} today={today} />}
    </>
  );
}

export default function CalendarPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader title="Calendar">
        <PrimaryLink href="/admin/calendar/new">New class</PrimaryLink>
      </PageHeader>
      <Loader>
        <Calendar searchParams={searchParams} />
      </Loader>
    </>
  );
}
