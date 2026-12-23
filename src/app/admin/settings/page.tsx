import type { Metadata } from "next";
import { Details, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { WeekHours } from "@/components/admin/week-hours";
import { ActionForm, TextAreaField, TextField } from "@/components/ui/form";
import { saveSettings } from "@/features/admin/actions";
import { getStudio } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  const studio = await getStudio();
  return (
    <div className="grid gap-5">
      <Panel title="Fixed in this version">
        <Details
          items={[
            { label: "Currency", value: "US dollar (USD)" },
            { label: "Time zone", value: "Singapore time (Asia/Singapore, UTC+8)" },
          ]}
        />
      </Panel>
      <Panel title="Studio and booking rules">
        <ActionForm action={saveSettings} submit="Save settings" version={JSON.stringify(studio)}>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField name="name" label="Studio name" defaultValue={studio.name} maxLength={80} />
            <TextField name="email" type="email" label="Email" defaultValue={studio.email} maxLength={160} />
            <TextField name="address" label="Address" defaultValue={studio.address} maxLength={200} />
            <TextField name="phone" label="Phone" defaultValue={studio.phone} maxLength={40} />
            <TextField
              name="lead_time_minutes"
              label="Shortest notice, in minutes"
              inputMode="numeric"
              hint="How long before its start an individual session can still be booked."
              defaultValue={studio.lead_time_minutes}
            />
            <TextField
              name="horizon_days"
              label="Bookable period, in days"
              inputMode="numeric"
              hint="How far ahead guests can look and book."
              defaultValue={studio.horizon_days}
            />
            <TextField
              name="buffer_minutes"
              label="Break after a session, in minutes"
              inputMode="numeric"
              hint="Kept free after each new individual session."
              defaultValue={studio.buffer_minutes}
            />
            <WeekHours
              legend="Opening hours"
              off="Closed"
              days={studio.hours.map((day) => ({ weekday: day.weekday, start: day.opens, end: day.closes }))}
            />
            <TextAreaField
              name="cancellation_policy"
              label="Cancellation policy"
              hint="Shown on the public policy page."
              defaultValue={studio.cancellation_policy}
              maxLength={1000}
            />
          </div>
        </ActionForm>
      </Panel>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="max-w-4xl">
      <PageHeader title="Settings" />
      <Loader>
        <Settings />
      </Loader>
    </div>
  );
}
