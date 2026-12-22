import type { Metadata } from "next";
import Form from "next/form";
import { BookingTable } from "@/components/admin/booking-table";
import {
  Empty,
  FilterSelect,
  Loader,
  PageHeader,
  Pagination,
  PrimaryLink,
  SearchField,
} from "@/components/admin/parts";
import { secondaryButton } from "@/components/ui/button-styles";
import {
  bookingPeriods,
  bookingSorts,
  getAdminActivities,
  getAdminStaff,
  getBookings,
  PAGE_SIZE,
  type BookingFilters,
} from "@/features/admin/queries";
import { bookingStatuses, statusLabels } from "@/features/admin/schema";
import { plural } from "@/lib/format";
import { pageNumber, pick, queryString, singleValues } from "@/lib/query";

export const metadata: Metadata = { title: "Bookings" };

type Props = PageProps<"/admin/bookings">;
const statusFilters = ["active", ...bookingStatuses] as const;
const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

async function Bookings({ searchParams }: Pick<Props, "searchParams">) {
  const params = singleValues(await searchParams);
  const [activities, staff] = await Promise.all([getAdminActivities(), getAdminStaff()]);
  const filters: BookingFilters = {
    search: params.search,
    period: pick(params.period, bookingPeriods) ?? "upcoming",
    sort: pick(params.sort, bookingSorts) ?? "date",
    status: statusFilters.find((status) => status === params.status),
    kind: pick(params.kind, { class: "", individual: "" }),
    activity: activities.find((item) => item.id === params.activity)?.id,
    staff: staff.find((item) => item.id === params.staff)?.id,
    page: pageNumber(params.page),
  };
  const { rows, count } = await getBookings(filters);
  const href = (page: number) =>
    `/admin/bookings${queryString({ ...filters, page: page > 1 ? page : undefined })}`;

  return (
    <>
      <Form
        key={href(1)}
        action="/admin/bookings"
        role="search"
        aria-label="Filter bookings"
        className="mb-6 grid grid-cols-2 items-end gap-3 md:grid-cols-4"
      >
        <div className="col-span-2 md:col-span-1">
          <SearchField value={params.search} placeholder="Name, reference, activity" />
        </div>
        <FilterSelect label="When" name="period" value={filters.period} options={options(bookingPeriods)} />
        <FilterSelect label="Sort by" name="sort" value={filters.sort} options={options(bookingSorts)} />
        <FilterSelect
          label="Status"
          name="status"
          value={filters.status}
          any="Any status"
          options={statusFilters.map((value) => ({
            value,
            label: value === "active" ? "All but cancelled" : statusLabels[value],
          }))}
        />
        <FilterSelect
          label="Type"
          name="kind"
          value={filters.kind}
          any="Any type"
          options={options({ class: "Group class", individual: "Individual session" })}
        />
        <FilterSelect
          label="Activity"
          name="activity"
          value={filters.activity}
          any="Any activity"
          options={activities.map((item) => ({ value: item.id, label: item.name }))}
        />
        <FilterSelect
          label="Staff"
          name="staff"
          value={filters.staff}
          any="Anyone"
          options={staff.map((item) => ({ value: item.id, label: item.name }))}
        />
        <button type="submit" className={`${secondaryButton} col-span-2 md:col-span-1`}>
          Apply filters
        </button>
      </Form>
      <p role="status" className="text-mushroom-dark mb-3 text-sm">
        {plural(count, "booking")}
      </p>
      {rows.length ? (
        <BookingTable bookings={rows} caption="Bookings" />
      ) : (
        <Empty>No booking matches these filters.</Empty>
      )}
      <Pagination page={filters.page ?? 1} count={count} size={PAGE_SIZE} href={href} />
    </>
  );
}

export default function BookingsPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader title="Bookings">
        <PrimaryLink href="/admin/bookings/new">New booking</PrimaryLink>
      </PageHeader>
      <Loader>
        <Bookings searchParams={searchParams} />
      </Loader>
    </>
  );
}
