import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";
import { getStudio } from "@/features/catalogue/queries";

export const metadata: Metadata = { title: "Cancellation Policy" };

export default async function CancellationPage() {
  const { cancellation_policy } = await getStudio();
  return (
    <ProsePage
      title="Cancellation Policy"
      intro="Plans change. Here is how we handle it, for you and for us."
      sections={[
        {
          title: "Classes and individual sessions",
          text: cancellation_policy,
        },
        {
          title: "Late arrival",
          text: "Classes start on time. For treatments, a late start shortens the session so the next guest is not kept waiting.",
        },
        {
          title: "If we cancel",
          text: "When a teacher is unavailable and cannot be replaced, the class is cancelled and all its bookings with it.",
        },
      ]}
    />
  );
}
