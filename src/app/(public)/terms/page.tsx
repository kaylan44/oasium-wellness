import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms & Conditions"
      intro="The essentials of using this website and booking with us."
      sections={[
        {
          title: "Bookings",
          text: "A booking is for one person and one session. Retreat requests are not bookings: they are reviewed before any place is offered.",
        },
        {
          title: "Prices and payment",
          text: "Prices are shown in US dollars. No payment is taken on this website and card details are never requested.",
        },
        {
          title: "What you enter",
          text: "The admin area can be opened without a login. Please keep anything you type appropriate for others to see, and do not enter confidential information.",
        },
        {
          title: "Availability",
          text: "The website is provided as it is, without guarantee. Bookings and requests made here are erased every night.",
        },
      ]}
    />
  );
}
