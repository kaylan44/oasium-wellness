import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionForm, ChoiceGroup, SelectField, TextAreaField, TextField } from "@/components/ui/form";
import { getCategories, getRetreats } from "@/features/catalogue/queries";
import { requestRetreat } from "@/features/retreats/actions";

export const metadata: Metadata = {
  title: "Request a Retreat",
  description: "Tell us about the retreat you have in mind. A request is not a booking.",
};

type Props = PageProps<"/retreats/request">;

async function RequestForm({ searchParams }: Partial<Pick<Props, "searchParams">>) {
  const [retreats, categories, params] = await Promise.all([getRetreats(), getCategories(), searchParams]);
  const program = retreats.find((item) => item.slug === params?.program);
  return (
    <ActionForm action={requestRetreat} submit="Send request" version={program?.slug}>
      <div className="grid gap-6 sm:grid-cols-2">
        <SelectField
          name="program"
          label="Programme"
          wide
          defaultValue={program?.slug ?? ""}
          options={[
            { value: "", label: "A custom retreat" },
            ...retreats.map((item) => ({ value: item.slug, label: item.name })),
          ]}
        />
        <TextField name="start" type="date" label="Earliest start" />
        <TextField name="end" type="date" label="Latest end" />
        <TextField
          name="duration"
          label="Length in days"
          inputMode="numeric"
          defaultValue={program?.duration_days ?? 3}
        />
        <TextField
          name="participants"
          label="Participants"
          inputMode="numeric"
          defaultValue={2}
          hint="Up to 30."
        />
        <ChoiceGroup
          name="categories"
          label="Activities you would like, optional"
          options={categories.map((item) => ({ value: item.slug, label: item.name }))}
        />
        <TextAreaField name="notes" label="Anything else, optional" maxLength={600} />
        <TextField name="name" label="Name" autoComplete="name" />
        <TextField name="email" type="email" label="Email" autoComplete="email" />
      </div>
    </ActionForm>
  );
}

export default function RetreatRequestPage({ searchParams }: Props) {
  return (
    <div className="shell grid gap-12 py-20 md:grid-cols-[1fr_1.4fr] md:py-28">
      <div>
        <h1 className="text-title">Tell us about your retreat</h1>
        <p className="text-cocoa mt-6 max-w-sm leading-relaxed">
          Choose a programme to adapt, or start from your own idea. The studio reviews each request before
          proposing anything: this is not a booking.
        </p>
        <p className="text-mushroom-dark mt-4 max-w-sm leading-relaxed">
          This is a demo, so please use a fictional name and email. No message will be sent.
        </p>
      </div>
      <Suspense fallback={<RequestForm />}>
        <RequestForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
