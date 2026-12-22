import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy Policy"
      intro="You can explore everything here without giving any real personal information."
      sections={[
        {
          title: "Use a fictional name",
          text: "Whenever this demo asks for a name or an email address, an invented one works just as well. No email is ever sent.",
        },
        {
          title: "What is stored",
          text: "Only what you type into a form, in the project's database. Names and email addresses entered by visitors are hidden in the admin demo.",
        },
        {
          title: "How long",
          text: "Everything visitors enter is permanently erased by the nightly reset, at around 02:00 Bali time.",
        },
        { title: "Tracking", text: "This website uses no advertising or analytics cookies." },
      ]}
    />
  );
}
