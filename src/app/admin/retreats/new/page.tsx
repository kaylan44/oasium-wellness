import type { Metadata } from "next";
import { BackLink, Loader, PageHeader } from "@/components/admin/parts";
import { RetreatForm } from "@/components/admin/retreat-form";
import { getAdminActivities, getAdminStaff } from "@/features/admin/queries";

export const metadata: Metadata = { title: "New retreat" };

async function NewRetreat() {
  const [activities, staff] = await Promise.all([getAdminActivities(), getAdminStaff()]);
  return (
    <RetreatForm
      activities={activities.filter((item) => item.active)}
      staff={staff.filter((item) => item.active)}
    />
  );
}

export default function NewRetreatPage() {
  return (
    <div className="max-w-4xl">
      <BackLink href="/admin/retreats">All retreats</BackLink>
      <PageHeader title="New retreat" note="Create the programme first, then add its dates." />
      <Loader>
        <NewRetreat />
      </Loader>
    </div>
  );
}
