import type { Metadata } from "next";
import Form from "next/form";
import {
  BackLink,
  Empty,
  FilterField,
  FilterSelect,
  Loader,
  PageHeader,
  Panel,
} from "@/components/admin/parts";
import { secondaryButton } from "@/components/ui/button-styles";
import { ActionForm, ChoiceGroup, SelectField, TextField } from "@/components/ui/form";
import { createAdminBooking } from "@/features/admin/actions";
import { getAdminActivities, getOpenClasses, getSlots, type AdminActivity } from "@/features/admin/queries";
import { addDays, formatInstant, formatLongDate, formatTime, isDate, plural, studioDay } from "@/lib/format";
import { singleValues } from "@/lib/query";

export const metadata: Metadata = { title: "New booking" };

type Props = PageProps<"/admin/bookings/new">;

async function NewBooking({ searchParams }: Pick<Props, "searchParams">) {
  const params = singleValues(await searchParams);
  const activities = (await getAdminActivities()).filter((item) => item.active);
  const activity = activities.find((item) => item.id === params.activity);
  const date = isDate(params.date) ? params.date : addDays(studioDay(new Date()), 1);

  return (
    <div className="grid max-w-4xl gap-5">
      <Panel title="1. Activity">
        <Form
          key={`${activity?.id}${date}`}
          action="/admin/bookings/new"
          className="grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]"
        >
          <FilterSelect
            label="Activity"
            name="activity"
            value={activity?.id}
            any="Choose an activity"
            options={activities.map((item) => ({
              value: item.id,
              label: `${item.name} (${item.format === "group" ? "class" : "individual"})`,
            }))}
          />
          <FilterField label="Date, individual sessions only">
            <input
              type="date"
              name="date"
              defaultValue={date}
              className="border-mushroom bg-cream rounded-soft min-h-11 w-full border px-3 text-base md:text-sm"
            />
          </FilterField>
          <button type="submit" className={secondaryButton}>
            Show times
          </button>
        </Form>
      </Panel>
      {activity && <Times key={`${activity.id}${date}`} activity={activity} date={date} />}
    </div>
  );
}

async function Times({ activity, date }: { activity: AdminActivity; date: string }) {
  const options =
    activity.format === "group"
      ? (await getOpenClasses(activity.id)).map((item) => ({
          value: `class:${item.id}`,
          label: `${formatInstant(item.starts_at)}, ${plural(item.remaining, "place")} left`,
        }))
      : (await getSlots(activity.id, date)).map((slot) => ({
          value: `slot:${new Date(slot.starts_at).toISOString()}`,
          label: formatTime(slot.starts_at),
        }));
  if (options.length === 0) {
    return (
      <Empty>
        {activity.format === "group"
          ? "No upcoming class of this activity has a place left."
          : `Nobody is free on ${formatLongDate(date)}. Choose another date.`}
      </Empty>
    );
  }
  return (
    <Panel title="2. Time and customer">
      <ActionForm action={createAdminBooking} submit="Create booking">
        <input type="hidden" name="activity" value={activity.id} />
        <div className="grid gap-5 sm:grid-cols-2">
          <ChoiceGroup
            type="radio"
            name="target"
            label={activity.format === "group" ? "Class" : `Start on ${formatLongDate(date)}, Bali time`}
            options={options}
          />
          {activity.format === "individual" && (
            <SelectField
              name="staff"
              label="With"
              wide
              options={[
                { value: "", label: "Assign automatically" },
                ...activity.staff.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
          )}
          <TextField name="name" label="Name" autoComplete="off" />
          <TextField
            name="email"
            type="email"
            label="Email"
            autoComplete="off"
            hint="Use fictional details. They are masked once saved."
          />
        </div>
      </ActionForm>
    </Panel>
  );
}

export default function NewBookingPage({ searchParams }: Props) {
  return (
    <>
      <BackLink href="/admin/bookings">All bookings</BackLink>
      <PageHeader
        title="New booking"
        note="Same rules as the public website: availability, capacity and price are checked by the database."
      />
      <Loader>
        <NewBooking searchParams={searchParams} />
      </Loader>
    </>
  );
}
