import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityForm } from "@/components/admin/activity-form";
import { BackLink, linkClass, Loader, PageHeader } from "@/components/admin/parts";
import { getAdminActivities, getAdminStaff } from "@/features/admin/queries";
import { getCategories } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Activity" };

type Props = PageProps<"/admin/activities/[id]">;

async function EditActivity({ params }: Props) {
  const { id } = await params;
  const [activities, categories, staff] = await Promise.all([
    getAdminActivities(),
    getCategories(),
    getAdminStaff(),
  ]);
  const activity = activities.find((item) => item.id === id);
  if (!activity) notFound();
  return (
    <>
      <PageHeader
        title={activity.name}
        note="A new price or length applies to new classes and bookings. Existing ones do not change."
      >
        {activity.active && (
          <Link href={`/activities/${activity.slug}`} className={`${linkClass} py-3 text-sm`}>
            See it on the website
          </Link>
        )}
      </PageHeader>
      <ActivityForm
        activity={activity}
        categories={categories}
        staff={staff.filter((item) => item.active || activity.staff.some((person) => person.id === item.id))}
      />
    </>
  );
}

export default function ActivityPage(props: Props) {
  return (
    <div className="max-w-4xl">
      <BackLink href="/admin/activities">All activities</BackLink>
      <Loader>
        <EditActivity {...props} />
      </Loader>
    </div>
  );
}
