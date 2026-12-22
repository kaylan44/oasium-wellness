import type { Metadata } from "next";
import Link from "next/link";
import { Inactive, linkClass, Loader, PageHeader, PrimaryLink, tableClass } from "@/components/admin/parts";
import { RequestList } from "@/components/admin/request-list";
import { getAdminRetreats, getRetreatRequests } from "@/features/admin/queries";
import { formatDateRange, formatPrice, plural, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Retreats" };

async function Retreats() {
  const [retreats, requests] = await Promise.all([getAdminRetreats(), getRetreatRequests()]);
  const today = studioDay(new Date());
  return (
    <div className="grid gap-12">
      <section>
        <h2 className="mb-3 text-2xl">Requests</h2>
        <RequestList requests={requests} />
      </section>
      <section>
        <h2 className="mb-3 text-2xl">Programmes</h2>
        <table className={tableClass.table}>
          <caption className="sr-only">Retreat programmes</caption>
          <thead className={tableClass.head}>
            <tr>
              <th scope="col">Programme</th>
              <th scope="col">Next date</th>
              <th scope="col" className="max-md:hidden">
                Price
              </th>
              <th scope="col" className="max-md:hidden">
                Team
              </th>
            </tr>
          </thead>
          <tbody>
            {retreats.map((retreat) => {
              const next = retreat.sessions.find(
                (session) => session.status === "scheduled" && session.starts_on > today,
              );
              return (
                <tr key={retreat.id} className={tableClass.row}>
                  <td>
                    <Link href={`/admin/retreats/${retreat.id}`} className={linkClass}>
                      {retreat.name}
                    </Link>
                    {!retreat.active && <Inactive />}
                    <span className="text-mushroom-dark block">
                      {plural(retreat.duration_days, "day")}, up to {retreat.group_size} people
                    </span>
                  </td>
                  <td className="tabular-nums">
                    {next ? formatDateRange(next.starts_on, next.ends_on) : "None planned"}
                  </td>
                  <td className="tabular-nums max-md:hidden">{formatPrice(retreat.price_cents)}</td>
                  <td className="max-md:hidden">
                    {retreat.staff.map((item) => item.name).join(", ") || "Nobody"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default function RetreatsPage() {
  return (
    <>
      <PageHeader title="Retreats">
        <PrimaryLink href="/admin/retreats/new">New programme</PrimaryLink>
      </PageHeader>
      <Loader>
        <Retreats />
      </Loader>
    </>
  );
}
