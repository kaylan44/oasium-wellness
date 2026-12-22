import type { Metadata } from "next";
import { BackLink, Loader, PageHeader } from "@/components/admin/parts";
import { StaffForm } from "@/components/admin/staff-form";
import { getAdminActivities } from "@/features/admin/queries";

export const metadata: Metadata = { title: "New profile" };

async function NewStaff() {
  return <StaffForm activities={(await getAdminActivities()).filter((item) => item.active)} />;
}

export default function NewStaffPage() {
  return (
    <div className="max-w-4xl">
      <BackLink href="/admin/staff">All staff</BackLink>
      <PageHeader
        title="New profile"
        note="Please use a fictional person: profiles appear on the public website."
      />
      <Loader>
        <NewStaff />
      </Loader>
    </div>
  );
}
