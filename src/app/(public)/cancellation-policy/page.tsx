import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "Cancellation Policy" };

export default function CancellationPage() {
  return (
    <ProsePage
      title="Cancellation Policy"
      intro="The rules this fictional studio would apply. No real money is involved."
      sections={[
        {
          title: "Classes and individual sessions",
          text: "Cancel free of charge up to 12 hours before the start by contacting the studio. The place is then offered to someone else.",
        },
        {
          title: "Late arrival",
          text: "Classes start on time. For treatments, a late start shortens the session so the next guest is not kept waiting.",
        },
        {
          title: "If we cancel",
          text: "When a teacher is unavailable and cannot be replaced, the class is cancelled and all its bookings with it.",
        },
        {
          title: "In this demo",
          text: "Bookings are cancelled from the admin area, which is open to everyone.",
        },
      ]}
    />
  );
}
