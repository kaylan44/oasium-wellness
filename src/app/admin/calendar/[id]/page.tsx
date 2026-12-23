import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { BookingTable } from "@/components/admin/booking-table";
import { ClassForm } from "@/components/admin/class-form";
import { BackLink, Details, Empty, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { cancelClassSession } from "@/features/admin/actions";
import { getAdminActivities, getAdminStaff, getBookings, getClassSession } from "@/features/admin/queries";
import { formatInstant, formatPrice, formatTime, plural, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Class" };

type Props = PageProps<"/admin/calendar/[id]">;

async function ClassDetails({ params }: Props) {
  const { id } = await params;
  const session = await getClassSession(id);
  if (!session) notFound();
  const [guests, activities, staff] = await Promise.all([
    getBookings({ session: id, sort: "recent", limit: 200 }),
    getAdminActivities(),
    getAdminStaff(),
  ]);
  const editable = session.status === "scheduled" && new Date(session.starts_at) > new Date();
  const taught = activities.filter(
    (item) =>
      item.format === "group" && (item.id === session.activity.id || (item.active && guests.count === 0)),
  );

  return (
    <>
      <PageHeader
        title={session.activity.name}
        note={`${formatInstant(session.starts_at)} to ${formatTime(session.ends_at)}, Singapore time`}
      />
      <div className="grid gap-5">
        <Panel title={session.status === "cancelled" ? "Cancelled class" : editable ? "Edit class" : "Class"}>
          {editable ? (
            <ClassForm
              activities={taught}
              staff={staff.filter((person) =>
                person.activities.some((known) => taught.some((item) => item.id === known.id)),
              )}
              values={{
                id: session.id,
                activity: session.activity.id,
                staff: session.staff.id,
                date: studioDay(new Date(session.starts_at)),
                time: formatTime(session.starts_at),
                capacity: session.capacity,
                price_cents: session.price_cents,
              }}
            />
          ) : (
            <Details
              items={[
                { label: "Instructor", value: session.staff.name },
                { label: "Price", value: formatPrice(session.price_cents) },
                { label: "Capacity", value: session.capacity },
              ]}
            />
          )}
        </Panel>
        <Panel title={`Guests, ${session.booked} of ${session.capacity}`}>
          {guests.rows.length ? (
            <BookingTable bookings={guests.rows} caption="Guests of this class" guests />
          ) : (
            <Empty>Nobody has booked yet.</Empty>
          )}
        </Panel>
        {editable && (
          <ActionButton
            action={cancelClassSession}
            values={{ id: session.id }}
            confirm={`Cancel this class? ${
              session.booked ? `${plural(session.booked, "booking")} will be cancelled with it. ` : ""
            }No message is sent, and this cannot be undone.`}
          >
            Cancel class
          </ActionButton>
        )}
      </div>
    </>
  );
}

export default function ClassPage(props: Props) {
  return (
    <>
      <BackLink href="/admin/calendar">Calendar</BackLink>
      <Loader>
        <ClassDetails {...props} />
      </Loader>
    </>
  );
}
