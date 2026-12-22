import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingTable } from "@/components/admin/booking-table";
import { BackLink, Details, Empty, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { RequestList } from "@/components/admin/request-list";
import { getBookings, getCustomer, getRetreatRequests } from "@/features/admin/queries";
import { formatInstant, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Customer" };

type Props = PageProps<"/admin/customers/[id]">;

async function CustomerDetails({ params }: Props) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();
  const [bookings, requests] = await Promise.all([
    getBookings({ customer: id, limit: 100 }),
    getRetreatRequests(id),
  ]);
  const voided = bookings.rows
    .filter((item) => item.payment_status === "voided")
    .reduce((sum, item) => sum + item.price_cents, 0);
  return (
    <>
      <PageHeader title={customer.name} note={customer.email} />
      <div className="grid gap-5">
        <Panel title="Simulated payments">
          <Details
            items={[
              { label: "Paid", value: formatPrice(customer.paid_cents) },
              { label: "Voided by cancellations", value: formatPrice(voided) },
              { label: "Customer since", value: formatInstant(customer.created_at) },
              {
                label: "Contact details",
                value: customer.is_demo ? "Fictional demo customer" : "Masked, as a visitor typed them",
              },
            ]}
          />
        </Panel>
        <Panel title="Bookings">
          {bookings.rows.length ? (
            <BookingTable bookings={bookings.rows} caption="Bookings of this customer" />
          ) : (
            <Empty>No booking yet.</Empty>
          )}
        </Panel>
        <Panel title="Retreat requests">
          <RequestList requests={requests} />
        </Panel>
      </div>
    </>
  );
}

export default function CustomerPage(props: Props) {
  return (
    <>
      <BackLink href="/admin/customers">All customers</BackLink>
      <Loader>
        <CustomerDetails {...props} />
      </Loader>
    </>
  );
}
