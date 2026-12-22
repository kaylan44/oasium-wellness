import Link from "next/link";
import type { Booking } from "@/features/admin/queries";
import { formatInstant, formatPrice } from "@/lib/format";
import { linkClass, Status, tableClass } from "./parts";

/** Secondary columns drop out on small screens: the booking page has them all. */
export function BookingTable(props: {
  bookings: Booking[];
  caption: string;
  /** For the guests of one class: leaves out what they all share. */
  guests?: boolean;
}) {
  const { bookings, caption, guests } = props;
  return (
    <table className={tableClass.table}>
      <caption className="sr-only">{caption}</caption>
      <thead className={tableClass.head}>
        <tr>
          {!guests && <th scope="col">Session</th>}
          <th scope="col">Customer</th>
          {!guests && (
            <th scope="col" className="max-md:hidden">
              With
            </th>
          )}
          <th scope="col" className="max-lg:hidden">
            Reference
          </th>
          <th scope="col" className="max-md:hidden">
            Price
          </th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {bookings.map((booking) => (
          <tr key={booking.id} className={tableClass.row}>
            {!guests && (
              <td>
                <Link href={`/admin/bookings/${booking.id}`} className={linkClass}>
                  {booking.activity_name}
                </Link>
                <span className="text-mushroom-dark block whitespace-nowrap tabular-nums">
                  {formatInstant(booking.starts_at)}
                </span>
              </td>
            )}
            <td className="break-words">
              {guests ? (
                <Link href={`/admin/bookings/${booking.id}`} className={linkClass}>
                  {booking.customer_name}
                </Link>
              ) : (
                booking.customer_name
              )}
            </td>
            {!guests && <td className="max-md:hidden">{booking.staff_name}</td>}
            <td className="tabular-nums max-lg:hidden">{booking.reference}</td>
            <td className="tabular-nums max-md:hidden">{formatPrice(booking.price_cents)}</td>
            <td className="!pr-0">
              <Status value={booking.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
