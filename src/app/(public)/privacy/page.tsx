import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy Policy"
      intro="We ask for as little as possible, and keep it for as short a time as possible."
      sections={[
        {
          title: "What we ask for",
          text: "A name and an email address when you book or request a retreat, with any notes you choose to add. You can browse everything else without giving any. We do not send emails.",
        },
        {
          title: "Who can see it",
          text: "The admin area can be opened without a login. The names, email addresses and notes you enter are masked there, but the sessions and dates you choose are visible.",
        },
        {
          title: "How long",
          text: "Everything you enter, bookings and requests included, is permanently erased every night at around 02:00 Singapore time.",
        },
        { title: "Tracking", text: "This website uses no advertising or analytics cookies." },
      ]}
    />
  );
}
