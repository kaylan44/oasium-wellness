import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms & Conditions"
      intro="This website is a demonstration. Using it creates no contract and no obligation."
      sections={[
        {
          title: "A fictional service",
          text: "Oasium Wellness does not exist as a business. Classes, treatments, retreats, staff and prices are sample content, and nothing shown here can be bought or attended.",
        },
        {
          title: "No payment",
          text: "No real payment is taken and card details are never requested. Amounts are displayed to illustrate how a booking platform works.",
        },
        {
          title: "Shared demo",
          text: "The admin area is open to every visitor. Please keep anything you type appropriate for others to see, and do not enter confidential information.",
        },
        {
          title: "Availability",
          text: "The website is provided as it is, without guarantee. Its data is reset every night.",
        },
      ]}
    />
  );
}
