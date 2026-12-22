import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton } from "@/components/admin/action-button";
import { Inactive, linkClass, Loader, PageHeader, PrimaryLink, tableClass } from "@/components/admin/parts";
import { reorderActivity } from "@/features/admin/actions";
import { getAdminActivities, type AdminActivity } from "@/features/admin/queries";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Activities" };

const arrow =
  "rounded-soft border-taupe hover:bg-sand size-11 border text-sm transition-colors disabled:opacity-30";

async function Activities() {
  const groups = Map.groupBy(await getAdminActivities(), (item) => item.category.name);
  return (
    <div className="grid gap-10">
      {[...groups].map(([category, activities]) => (
        <section key={category}>
          <h2 className="mb-3 text-2xl">{category}</h2>
          <Table category={category} activities={activities} />
        </section>
      ))}
    </div>
  );
}

function Table({ category, activities }: { category: string; activities: AdminActivity[] }) {
  return (
    <table className={`${tableClass.table} md:table-fixed`}>
      <caption className="sr-only">{category}</caption>
      <thead className={tableClass.head}>
        <tr>
          <th scope="col">Activity</th>
          <th scope="col" className="max-md:hidden md:w-24">
            Length
          </th>
          <th scope="col" className="md:w-20">
            Price
          </th>
          <th scope="col" className="max-md:hidden">
            Staff
          </th>
          <th scope="col" className="w-28">
            Order
          </th>
        </tr>
      </thead>
      <tbody>
        {activities.map((activity, index) => (
          <tr key={activity.id} className={tableClass.row}>
            <td>
              <Link href={`/admin/activities/${activity.id}`} className={linkClass}>
                {activity.name}
              </Link>
              {!activity.active && <Inactive />}
              <span className="text-mushroom-dark block">
                {activity.format === "group" ? `Class for ${activity.capacity}` : "Individual"}
              </span>
            </td>
            <td className="tabular-nums max-md:hidden">{activity.duration_minutes} min</td>
            <td className="tabular-nums">{formatPrice(activity.price_cents)}</td>
            <td className="max-md:hidden">
              {activity.staff.map((item) => item.name).join(", ") || "Nobody"}
            </td>
            <td className="!pr-0">
              <div className="flex gap-1.5">
                <ActionButton
                  action={reorderActivity}
                  values={{ id: activity.id, direction: "up" }}
                  label={`Move ${activity.name} up`}
                  disabled={index === 0}
                  className={arrow}
                >
                  ↑
                </ActionButton>
                <ActionButton
                  action={reorderActivity}
                  values={{ id: activity.id, direction: "down" }}
                  label={`Move ${activity.name} down`}
                  disabled={index === activities.length - 1}
                  className={arrow}
                >
                  ↓
                </ActionButton>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ActivitiesPage() {
  return (
    <>
      <PageHeader
        title="Activities"
        note="What the website offers, in this order. Deactivate what you no longer offer."
      >
        <PrimaryLink href="/admin/activities/new">New activity</PrimaryLink>
      </PageHeader>
      <Loader>
        <Activities />
      </Loader>
    </>
  );
}
