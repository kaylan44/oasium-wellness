import type { Metadata } from "next";
import { ActivityForm } from "@/components/admin/activity-form";
import { BackLink, Loader, PageHeader } from "@/components/admin/parts";
import { getAdminStaff } from "@/features/admin/queries";
import { getCategories } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "New activity" };

async function NewActivity() {
  const [categories, staff] = await Promise.all([getCategories(), getAdminStaff()]);
  return <ActivityForm categories={categories} staff={staff.filter((item) => item.active)} />;
}

export default function NewActivityPage() {
  return (
    <div className="max-w-4xl">
      <BackLink href="/admin/activities">All activities</BackLink>
      <PageHeader title="New activity" />
      <Loader>
        <NewActivity />
      </Loader>
    </div>
  );
}
