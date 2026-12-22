import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { BackLink, Empty, linkClass, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { StaffForm } from "@/components/admin/staff-form";
import { ActionForm, TextField } from "@/components/ui/form";
import { addTimeOff, removeTimeOff } from "@/features/admin/actions";
import { getAdminActivities, getAdminStaff } from "@/features/admin/queries";
import { formatDateRange, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Staff profile" };

type Props = PageProps<"/admin/staff/[id]">;

async function EditStaff({ params }: Props) {
  const { id } = await params;
  const [staff, activities] = await Promise.all([getAdminStaff(), getAdminActivities()]);
  const person = staff.find((item) => item.id === id);
  if (!person) notFound();
  const now = new Date();
  const timeOff = person.time_off
    .filter((item) => new Date(item.ends_at) > now)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
    .map((item) => ({
      ...item,
      dates: formatDateRange(
        studioDay(new Date(item.starts_at)),
        studioDay(new Date(Date.parse(item.ends_at) - 1)),
      ),
    }));

  return (
    <>
      <PageHeader title={person.name} note={person.role}>
        <div className="flex flex-wrap gap-6 text-sm">
          <Link href={`/admin/calendar?staff=${person.id}`} className={`${linkClass} py-3`}>
            See their calendar
          </Link>
          {person.active && (
            <Link href={`/team/${person.slug}`} className={`${linkClass} py-3`}>
              See the public profile
            </Link>
          )}
        </div>
      </PageHeader>
      <div className="grid gap-5">
        <Panel title="Time off">
          {timeOff.length === 0 && <Empty>No time off is planned.</Empty>}
          <ul className="mb-6 text-sm">
            {timeOff.map((item) => (
              <li
                key={item.id}
                className="border-taupe/60 flex flex-wrap items-center justify-between gap-3 border-b py-2"
              >
                <span className="tabular-nums">
                  {item.dates}
                  {item.reason && <span className="text-mushroom-dark block">{item.reason}</span>}
                </span>
                <ActionButton
                  action={removeTimeOff}
                  values={{ id: item.id }}
                  label={`Remove time off, ${item.dates}`}
                >
                  Remove
                </ActionButton>
              </li>
            ))}
          </ul>
          <ActionForm action={addTimeOff} submit="Add time off" version={String(timeOff.length)}>
            <input type="hidden" name="staff" value={person.id} />
            <div className="grid gap-5 sm:grid-cols-3">
              <TextField name="first" type="date" label="First day" />
              <TextField name="last" type="date" label="Last day, included" />
              <TextField name="reason" label="Reason, optional" maxLength={120} />
            </div>
          </ActionForm>
        </Panel>
        <Panel title="Profile and availability">
          <StaffForm
            person={person}
            activities={activities.filter(
              (item) => item.active || person.activities.some((known) => known.id === item.id),
            )}
          />
        </Panel>
      </div>
    </>
  );
}

export default function StaffMemberPage(props: Props) {
  return (
    <div className="max-w-5xl">
      <BackLink href="/admin/staff">All staff</BackLink>
      <Loader>
        <EditStaff {...props} />
      </Loader>
    </div>
  );
}
