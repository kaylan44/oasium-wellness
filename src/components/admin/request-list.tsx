import Link from "next/link";
import type { getRetreatRequests } from "@/features/admin/queries";
import { formatDateRange, plural } from "@/lib/format";
import { Empty, linkClass, Status, tableClass } from "./parts";

export function RequestList({ requests }: { requests: Awaited<ReturnType<typeof getRetreatRequests>> }) {
  if (requests.length === 0) return <Empty>No request.</Empty>;
  return (
    <table className={tableClass.table}>
      <caption className="sr-only">Retreat requests</caption>
      <thead className={tableClass.head}>
        <tr>
          <th scope="col">Request</th>
          <th scope="col">Group</th>
          <th scope="col" className="max-md:hidden">
            Preferred dates
          </th>
          <th scope="col" className="max-lg:hidden">
            Programme
          </th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => (
          <tr key={request.id} className={tableClass.row}>
            <td>
              <Link href={`/admin/retreats/requests/${request.id}`} className={linkClass}>
                {request.customer_name}
              </Link>
              <span className="text-mushroom-dark block">{request.reference}</span>
            </td>
            <td>
              {plural(request.participants, "person", "people")}, {plural(request.duration_days, "day")}
            </td>
            <td className="tabular-nums max-md:hidden">
              {formatDateRange(request.preferred_start, request.preferred_end)}
            </td>
            <td className="max-lg:hidden">{request.program_name ?? "Custom"}</td>
            <td className="!pr-0">
              <Status value={request.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
