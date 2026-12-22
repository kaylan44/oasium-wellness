import Link from "next/link";
import { BookingTable } from "@/components/admin/booking-table";
import { Empty, linkClass, Loader, PageHeader, Panel, PrimaryLink, Status } from "@/components/admin/parts";
import { getAdminRetreats, getBookings, getOverview, getRetreatRequests } from "@/features/admin/queries";
import { formatDateRange, formatInstant, formatPrice, plural, studioDay } from "@/lib/format";

async function Overview() {
  const [overview, todayList, recent, retreats, requests] = await Promise.all([
    getOverview(),
    getBookings({ period: "today", status: "active", limit: 8 }),
    getBookings({ sort: "recent", limit: 6 }),
    getAdminRetreats(),
    getRetreatRequests(),
  ]);
  const today = studioDay(new Date());
  const figures = [
    {
      label: "Bookings today",
      value: overview.bookings_today,
      href: "/admin/bookings?period=today&status=active",
    },
    {
      label: "Upcoming bookings",
      value: overview.bookings_upcoming,
      href: "/admin/bookings?status=confirmed",
    },
    {
      label: "Class occupancy, next 7 days",
      value: `${overview.occupancy_percent}%`,
      href: "/admin/calendar?kind=class",
    },
    { label: "New retreat requests", value: overview.new_retreat_requests, href: "/admin/retreats" },
  ];
  const dates = retreats
    .flatMap((retreat) => retreat.sessions.map((session) => ({ retreat, session })))
    .filter(({ session }) => session.status === "scheduled" && session.starts_on > today)
    .sort((a, b) => a.session.starts_on.localeCompare(b.session.starts_on))
    .slice(0, 4);
  const pending = requests.filter((request) => request.status === "new" || request.status === "in_review");
  const highest = Math.max(1, ...overview.revenue_by_activity.map((item) => item.cents));

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <ul className="grid grid-cols-2 gap-3 md:gap-5 xl:col-span-3 xl:grid-cols-4">
        {figures.map((figure) => (
          <li key={figure.label}>
            <Link
              href={figure.href}
              className="border-sand bg-cream rounded-soft hover:border-taupe flex h-full flex-col justify-between gap-3 border p-4 transition-colors md:p-6"
            >
              <span className="text-mushroom-dark text-sm">{figure.label}</span>
              <span className="text-3xl tabular-nums">{figure.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid content-start gap-5 xl:col-span-2">
        <Panel
          title="Today"
          action={
            <Link href="/admin/calendar?view=day" className={`${linkClass} py-3 text-sm`}>
              Open the day
            </Link>
          }
        >
          {todayList.rows.length ? (
            <BookingTable bookings={todayList.rows} caption="Bookings today" />
          ) : (
            <Empty>No booking today.</Empty>
          )}
          {todayList.count > todayList.rows.length && (
            <Link
              href="/admin/bookings?period=today&status=active"
              className={`${linkClass} mt-2 inline-block py-3 text-sm`}
            >
              See all {todayList.count} bookings today
            </Link>
          )}
        </Panel>
        <Panel
          title="Recent bookings"
          action={
            <Link href="/admin/bookings?period=all&sort=recent" className={`${linkClass} py-3 text-sm`}>
              See all
            </Link>
          }
        >
          <BookingTable bookings={recent.rows} caption="Recent bookings" />
        </Panel>
      </div>

      <div className="grid content-start gap-5">
        <Panel title="Simulated revenue">
          <p className="text-3xl tabular-nums">{formatPrice(overview.revenue_30_days_cents)}</p>
          <p className="text-mushroom-dark mt-1 mb-5 text-sm">Booked in the last 30 days, by activity</p>
          <table className="w-full text-sm">
            <caption className="sr-only">Simulated revenue by activity, last 30 days</caption>
            <tbody>
              {overview.revenue_by_activity.map((item) => (
                <tr key={item.name}>
                  <th scope="row" className="pt-2.5 text-left font-normal">
                    {item.name}
                    <span
                      aria-hidden="true"
                      className="bg-mushroom mt-1.5 block h-2 rounded-r-[3px]"
                      style={{ width: `${(100 * item.cents) / highest}%` }}
                    />
                  </th>
                  <td className="w-20 pt-2.5 text-right align-bottom leading-none tabular-nums">
                    {formatPrice(item.cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Next retreats">
          {dates.length === 0 && <Empty>No retreat is planned.</Empty>}
          <ul className="text-sm">
            {dates.map(({ retreat, session }) => (
              <li key={session.id} className="border-taupe/60 border-t py-3">
                <Link href={`/admin/retreats/${retreat.id}`} className={`${linkClass} inline-block py-1`}>
                  {retreat.name}
                </Link>
                <span className="text-mushroom-dark block tabular-nums">
                  {formatDateRange(session.starts_on, session.ends_on)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Requests to answer">
          {pending.length === 0 && <Empty>Every request has been processed.</Empty>}
          <ul className="text-sm">
            {pending.slice(0, 5).map((request) => (
              <li
                key={request.id}
                className="border-taupe/60 flex items-start justify-between gap-3 border-t py-3"
              >
                <span>
                  <Link
                    href={`/admin/retreats/requests/${request.id}`}
                    className={`${linkClass} inline-block py-1`}
                  >
                    {request.customer_name}
                  </Link>
                  <span className="text-mushroom-dark block">
                    {plural(request.participants, "person", "people")}, received{" "}
                    {formatInstant(request.created_at)}
                  </span>
                </span>
                <Status value={request.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <>
      <PageHeader title="Overview">
        <PrimaryLink href="/admin/bookings/new">New booking</PrimaryLink>
      </PageHeader>
      <Loader>
        <Overview />
      </Loader>
    </>
  );
}
