import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import {
  Empty,
  linkClass,
  Loader,
  PageHeader,
  Pagination,
  SearchField,
  tableClass,
} from "@/components/admin/parts";
import { secondaryButton } from "@/components/ui/button-styles";
import { getCustomers, PAGE_SIZE } from "@/features/admin/queries";
import { formatInstant, formatPrice, plural } from "@/lib/format";
import { pageNumber, queryString, singleValues } from "@/lib/query";

export const metadata: Metadata = { title: "Customers" };

type Props = PageProps<"/admin/customers">;

async function Customers({ searchParams }: Pick<Props, "searchParams">) {
  const params = singleValues(await searchParams);
  const page = pageNumber(params.page);
  const { rows, count } = await getCustomers({ search: params.search, page });
  return (
    <>
      <Form
        key={params.search}
        action="/admin/customers"
        role="search"
        aria-label="Search customers"
        className="mb-6 grid max-w-xl grid-cols-[1fr_auto] items-end gap-3"
      >
        <SearchField value={params.search} placeholder="Name or email" />
        <button type="submit" className={secondaryButton}>
          Search
        </button>
      </Form>
      <p role="status" className="text-mushroom-dark mb-3 text-sm">
        {plural(count, "customer")}
      </p>
      {rows.length === 0 && <Empty>No customer matches this search.</Empty>}
      {rows.length > 0 && (
        <table className={tableClass.table}>
          <caption className="sr-only">Customers</caption>
          <thead className={tableClass.head}>
            <tr>
              <th scope="col">Customer</th>
              <th scope="col">Bookings</th>
              <th scope="col">Paid</th>
              <th scope="col" className="max-md:hidden">
                Last visit
              </th>
              <th scope="col" className="max-md:hidden">
                Retreat requests
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((customer) => (
              <tr key={customer.id} className={tableClass.row}>
                <td className="break-words">
                  <Link href={`/admin/customers/${customer.id}`} className={linkClass}>
                    {customer.name}
                  </Link>
                  <span className="text-mushroom-dark block break-all">{customer.email}</span>
                </td>
                <td className="tabular-nums">{customer.bookings}</td>
                <td className="tabular-nums">{formatPrice(customer.paid_cents)}</td>
                <td className="tabular-nums max-md:hidden">
                  {customer.last_visit ? formatInstant(customer.last_visit) : "None yet"}
                </td>
                <td className="tabular-nums max-md:hidden">{customer.requests}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pagination
        page={page}
        count={count}
        size={PAGE_SIZE}
        href={(target) =>
          `/admin/customers${queryString({ search: params.search, page: target > 1 ? target : undefined })}`
        }
      />
    </>
  );
}

export default function CustomersPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader
        title="Customers"
        note="Built from bookings and retreat requests. Details typed by visitors are masked; the readable ones are fictional."
      />
      <Loader>
        <Customers searchParams={searchParams} />
      </Loader>
    </>
  );
}
