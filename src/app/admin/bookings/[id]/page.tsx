import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import {
  BackLink,
  Details,
  Empty,
  linkClass,
  Loader,
  PageHeader,
  Panel,
  Status,
} from "@/components/admin/parts";
import { ActionForm, SelectField, TextField } from "@/components/ui/form";
import { moveAppointment, moveClassBooking, setBookingStatus } from "@/features/admin/actions";
import { getAdminActivities, getBooking, getOpenClasses, type Booking } from "@/features/admin/queries";
import { formatInstant, formatPrice, formatTime, plural, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Booking" };

type Props = PageProps<"/admin/bookings/[id]">;

async function BookingDetails({ params }: Props) {
  const booking = await getBooking((await params).id);
  if (!booking) notFound();
  const started = new Date(booking.starts_at) <= new Date();

  return (
    <>
      <PageHeader title={booking.activity_name}>
        <Status value={booking.status} />
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr]">
        <Panel title="Details">
          <Details
            items={[
              { label: "Reference", value: booking.reference },
              {
                label: "Session",
                value: `${formatInstant(booking.starts_at)} to ${formatTime(booking.ends_at)}`,
              },
              {
                label: "Type",
                value: booking.session_id ? (
                  <Link href={`/admin/calendar/${booking.session_id}`} className={linkClass}>
                    Group class, see all guests
                  </Link>
                ) : (
                  "Individual session"
                ),
              },
              {
                label: "With",
                value: `${booking.staff_name}${booking.auto_assigned ? ", assigned automatically" : ""}`,
              },
              {
                label: "Customer",
                value: (
                  <>
                    <Link href={`/admin/customers/${booking.customer_id}`} className={linkClass}>
                      {booking.customer_name}
                    </Link>
                    <span className="block">{booking.customer_email}</span>
                  </>
                ),
              },
              {
                label: "Payment",
                value: `${formatPrice(booking.price_cents)}, ${booking.payment_status === "voided" ? "voided" : "nothing charged online"}`,
              },
              { label: "Booked on", value: formatInstant(booking.created_at) },
            ]}
          />
        </Panel>
        <Panel title="Status">
          <StatusActions booking={booking} started={started} />
        </Panel>
        {booking.status === "confirmed" && !started && (
          <div className="xl:col-span-2">
            {booking.session_id ? <MoveClass booking={booking} /> : <MoveAppointment booking={booking} />}
          </div>
        )}
      </div>
    </>
  );
}

function StatusActions({ booking, started }: { booking: Booking; started: boolean }) {
  const to = (status: string) => ({ id: booking.id, status });
  if (booking.status === "cancelled") {
    return <Empty>Cancelled: the place was released and the payment voided. This cannot be undone.</Empty>;
  }
  return (
    <div className="flex flex-wrap items-start gap-3">
      {started && booking.status !== "completed" && (
        <ActionButton action={setBookingStatus} values={to("completed")}>
          Mark as completed
        </ActionButton>
      )}
      {started && booking.status !== "no_show" && (
        <ActionButton action={setBookingStatus} values={to("no_show")}>
          Mark as no-show
        </ActionButton>
      )}
      {booking.status === "confirmed" && (
        <ActionButton
          action={setBookingStatus}
          values={to("cancelled")}
          confirm="Cancel this booking? Its place is released and its payment voided. No message is sent."
        >
          Cancel booking
        </ActionButton>
      )}
    </div>
  );
}

async function MoveClass({ booking }: { booking: Booking }) {
  const classes = (await getOpenClasses(booking.activity_id)).filter(
    (item) => item.id !== booking.session_id,
  );
  return (
    <Panel title="Move to another class">
      {classes.length === 0 ? (
        <Empty>No other class of this activity has a place left.</Empty>
      ) : (
        <ActionForm action={moveClassBooking} submit="Move booking" version={booking.session_id ?? ""}>
          <input type="hidden" name="id" value={booking.id} />
          <SelectField
            name="session"
            label="New date"
            hint="The price paid stays the same."
            options={classes.map((item) => ({
              value: item.id,
              label: `${formatInstant(item.starts_at)}, ${item.staff.name}, ${plural(item.remaining, "place")} left`,
            }))}
          />
        </ActionForm>
      )}
    </Panel>
  );
}

async function MoveAppointment({ booking }: { booking: Booking }) {
  const activity = (await getAdminActivities()).find((item) => item.id === booking.activity_id);
  return (
    <Panel title="Change the person or time">
      <ActionForm
        action={moveAppointment}
        submit="Save changes"
        version={`${booking.staff_id}${booking.starts_at}`}
      >
        <input type="hidden" name="id" value={booking.id} />
        <div className="grid gap-5 sm:grid-cols-3">
          <SelectField
            name="staff"
            label="With"
            defaultValue={booking.staff_id}
            options={(activity?.staff ?? []).map((item) => ({ value: item.id, label: item.name }))}
          />
          <TextField
            name="date"
            type="date"
            label="Date"
            defaultValue={studioDay(new Date(booking.starts_at))}
          />
          <TextField
            name="time"
            type="time"
            step={300}
            label="Start, Singapore time"
            defaultValue={formatTime(booking.starts_at)}
          />
        </div>
      </ActionForm>
    </Panel>
  );
}

export default function BookingPage(props: Props) {
  return (
    <>
      <BackLink href="/admin/bookings">All bookings</BackLink>
      <Loader>
        <BookingDetails {...props} />
      </Loader>
    </>
  );
}
