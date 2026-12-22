import type { Metadata } from "next";
import Link from "next/link";
import { Inactive, linkClass, Loader, PageHeader, PrimaryLink, tableClass } from "@/components/admin/parts";
import { getAdminStaff } from "@/features/admin/queries";
import { formatDateRange, studioDay, weekdays } from "@/lib/format";

export const metadata: Metadata = { title: "Staff" };

async function Staff() {
  const staff = await getAdminStaff();
  const now = new Date();
  return (
    <table className={tableClass.table}>
      <caption className="sr-only">Staff</caption>
      <thead className={tableClass.head}>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Working days</th>
          <th scope="col" className="max-md:hidden">
            Next time off
          </th>
          <th scope="col" className="max-lg:hidden">
            Activities
          </th>
        </tr>
      </thead>
      <tbody>
        {staff.map((person) => {
          const off = person.time_off
            .filter((item) => new Date(item.ends_at) > now)
            .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
          return (
            <tr key={person.id} className={tableClass.row}>
              <td>
                <Link href={`/admin/staff/${person.id}`} className={linkClass}>
                  {person.name}
                </Link>
                {!person.active && <Inactive />}
                <span className="text-mushroom-dark block">{person.role}</span>
              </td>
              <td>
                {weekdays
                  .filter(({ value }) => person.hours.some((rule) => rule.weekday === value))
                  .map(({ name }) => name.slice(0, 3))
                  .join(", ") || "None"}
              </td>
              <td className="tabular-nums max-md:hidden">
                {off
                  ? formatDateRange(
                      studioDay(new Date(off.starts_at)),
                      studioDay(new Date(Date.parse(off.ends_at) - 1)),
                    )
                  : "None planned"}
              </td>
              <td className="max-lg:hidden">
                {person.activities.map((item) => item.name).join(", ") || "None"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function StaffPage() {
  return (
    <>
      <PageHeader
        title="Staff"
        note="Profiles, qualifications and availability. They decide which times guests can book."
      >
        <PrimaryLink href="/admin/staff/new">New profile</PrimaryLink>
      </PageHeader>
      <Loader>
        <Staff />
      </Loader>
    </>
  );
}
