import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink, Details, linkClass, Loader, PageHeader, Panel, Status } from "@/components/admin/parts";
import { ActionForm, SelectField, TextAreaField, TextField } from "@/components/ui/form";
import { saveRetreatRequest } from "@/features/admin/actions";
import { getRetreatRequest } from "@/features/admin/queries";
import { requestStatuses, statusLabels } from "@/features/admin/schema";
import { getCategories } from "@/features/catalogue/queries";
import { formatDateRange, formatInstant, plural } from "@/lib/format";
import { toDollars } from "@/lib/forms";

export const metadata: Metadata = { title: "Retreat request" };

type Props = PageProps<"/admin/retreats/requests/[id]">;

async function RequestDetails({ params }: Props) {
  const [request, categories] = await Promise.all([getRetreatRequest((await params).id), getCategories()]);
  if (!request) notFound();
  return (
    <>
      <PageHeader title={request.customer_name} note={`Request ${request.reference}`}>
        <Status value={request.status} />
      </PageHeader>
      <div className="grid gap-5">
        <Panel title="Request">
          <Details
            items={[
              {
                label: "Preferred dates",
                value: formatDateRange(request.preferred_start, request.preferred_end),
              },
              {
                label: "Group",
                value: `${plural(request.participants, "person", "people")}, ${plural(request.duration_days, "day")}`,
              },
              {
                label: "Programme",
                value: request.program_id ? (
                  <Link href={`/admin/retreats/${request.program_id}`} className={linkClass}>
                    {request.program_name}
                  </Link>
                ) : (
                  "Custom"
                ),
              },
              {
                label: "Preferred activities",
                value:
                  categories
                    .filter((item) => request.category_slugs.includes(item.slug))
                    .map((item) => item.name)
                    .join(", ") || "No preference",
              },
              { label: "Notes", value: request.notes || "None" },
              {
                label: "Customer",
                value: (
                  <Link href={`/admin/customers/${request.customer_id}`} className={linkClass}>
                    {request.customer_email}
                  </Link>
                ),
              },
              { label: "Received", value: formatInstant(request.created_at) },
            ]}
          />
        </Panel>
        <Panel title="Answer">
          <ActionForm action={saveRetreatRequest} submit="Save request" version={request.updated_at}>
            <input type="hidden" name="id" value={request.id} />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                name="status"
                label="Status"
                hint="For the record only: no message is sent."
                defaultValue={request.status}
                options={requestStatuses.map((value) => ({ value, label: statusLabels[value] }))}
              />
              <TextField
                name="proposal_price"
                label="Proposed price in US dollars, optional"
                inputMode="decimal"
                defaultValue={request.proposal_cents === null ? "" : toDollars(request.proposal_cents)}
              />
              <TextAreaField
                name="proposal"
                label="Proposal"
                defaultValue={request.proposal}
                maxLength={1000}
              />
              <TextAreaField
                name="internal_notes"
                label="Internal notes"
                defaultValue={request.internal_notes}
                maxLength={1000}
              />
            </div>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}

export default function RequestPage(props: Props) {
  return (
    <div className="max-w-4xl">
      <BackLink href="/admin/retreats">All retreats and requests</BackLink>
      <Loader>
        <RequestDetails {...props} />
      </Loader>
    </div>
  );
}
