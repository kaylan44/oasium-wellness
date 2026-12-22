import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { BackLink, Empty, linkClass, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { RetreatForm } from "@/components/admin/retreat-form";
import { ActionForm, TextField } from "@/components/ui/form";
import { addRetreatDate, cancelRetreatDate } from "@/features/admin/actions";
import { getAdminActivities, getAdminRetreats, getAdminStaff } from "@/features/admin/queries";
import { formatDateRange, plural, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Retreat" };

type Props = PageProps<"/admin/retreats/[id]">;

async function EditRetreat({ params }: Props) {
  const { id } = await params;
  const [retreats, activities, staff] = await Promise.all([
    getAdminRetreats(),
    getAdminActivities(),
    getAdminStaff(),
  ]);
  const retreat = retreats.find((item) => item.id === id);
  if (!retreat) notFound();
  const today = studioDay(new Date());
  const dates = retreat.sessions.filter((item) => item.status === "scheduled" && item.ends_on >= today);
  const has = (list: { id: string }[], item: { id: string }) => list.some((known) => known.id === item.id);

  return (
    <>
      <PageHeader
        title={retreat.name}
        note={`${plural(retreat.duration_days, "day")}. A different number of days also changes its planned dates.`}
      >
        {retreat.active && (
          <Link href={`/retreats/${retreat.slug}`} className={`${linkClass} py-3 text-sm`}>
            See it on the website
          </Link>
        )}
      </PageHeader>
      <div className="grid gap-5">
        <Panel title="Dates">
          {dates.length === 0 && <Empty>No date is planned.</Empty>}
          <ul className="mb-6 text-sm">
            {dates.map((session) => {
              const label = formatDateRange(session.starts_on, session.ends_on);
              return (
                <li
                  key={session.id}
                  className="border-taupe/60 flex flex-wrap items-center justify-between gap-3 border-b py-2 tabular-nums"
                >
                  {label}
                  {session.starts_on > today ? (
                    <ActionButton
                      action={cancelRetreatDate}
                      values={{ id: session.id }}
                      label={`Cancel the date ${label}`}
                      confirm={`Cancel the retreat of ${label}? Its team becomes available again.`}
                    >
                      Cancel date
                    </ActionButton>
                  ) : (
                    <span className="text-mushroom-dark">In progress</span>
                  )}
                </li>
              );
            })}
          </ul>
          <ActionForm action={addRetreatDate} submit="Add date" version={String(dates.length)}>
            <input type="hidden" name="program" value={retreat.id} />
            <div className="max-w-xs">
              <TextField name="starts_on" type="date" label="First day" hint="The whole team must be free." />
            </div>
          </ActionForm>
        </Panel>
        <Panel title="Programme">
          <RetreatForm
            retreat={retreat}
            activities={activities.filter((item) => item.active || has(retreat.activities, item))}
            staff={staff.filter((item) => item.active || has(retreat.staff, item))}
          />
        </Panel>
      </div>
    </>
  );
}

export default function RetreatPage(props: Props) {
  return (
    <div className="max-w-5xl">
      <BackLink href="/admin/retreats">All retreats</BackLink>
      <Loader>
        <EditRetreat {...props} />
      </Loader>
    </div>
  );
}
