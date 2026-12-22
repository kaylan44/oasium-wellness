import type { Metadata } from "next";
import Form from "next/form";
import { ClassForm } from "@/components/admin/class-form";
import { BackLink, FilterSelect, Loader, PageHeader, Panel } from "@/components/admin/parts";
import { secondaryButton } from "@/components/ui/button-styles";
import { getAdminActivities, getAdminStaff } from "@/features/admin/queries";
import { addDays, studioDay } from "@/lib/format";
import { singleValues } from "@/lib/query";

export const metadata: Metadata = { title: "New class" };

type Props = PageProps<"/admin/calendar/new">;

/** The activity comes first: it decides who can teach, the length, the price and the capacity. */
async function NewClass({ searchParams }: Pick<Props, "searchParams">) {
  const params = singleValues(await searchParams);
  const [allActivities, allStaff] = await Promise.all([getAdminActivities(), getAdminStaff()]);
  const activities = allActivities.filter((item) => item.active && item.format === "group");
  const activity = activities.find((item) => item.id === params.activity);
  const staff = allStaff.filter(
    (person) => person.active && activity?.staff.some((item) => item.id === person.id),
  );

  return (
    <div className="grid max-w-4xl gap-5">
      <Panel title="1. Activity">
        <Form
          key={activity?.id}
          action="/admin/calendar/new"
          className="grid items-end gap-4 sm:grid-cols-[1fr_auto]"
        >
          <FilterSelect
            label="Activity"
            name="activity"
            value={activity?.id}
            any="Choose an activity"
            options={activities.map((item) => ({ value: item.id, label: item.name }))}
          />
          <button type="submit" className={secondaryButton}>
            Continue
          </button>
        </Form>
      </Panel>
      {activity && (
        <Panel title={`2. ${activity.name}, ${activity.duration_minutes} minutes`}>
          {staff.length ? (
            <ClassForm
              key={activity.id}
              activities={[activity]}
              staff={staff}
              values={{
                id: "",
                activity: activity.id,
                staff: staff[0].id,
                date: addDays(studioDay(new Date()), 7),
                time: "09:00",
                capacity: activity.capacity ?? 10,
                price_cents: activity.price_cents,
              }}
            />
          ) : (
            <p className="text-sm">
              Nobody teaches this activity yet. Add someone from the activity page first.
            </p>
          )}
        </Panel>
      )}
    </div>
  );
}

export default function NewClassPage({ searchParams }: Props) {
  return (
    <>
      <BackLink href="/admin/calendar">Calendar</BackLink>
      <PageHeader title="New class" />
      <Loader>
        <NewClass searchParams={searchParams} />
      </Loader>
    </>
  );
}
