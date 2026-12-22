import type { Metadata } from "next";
import { Suspense } from "react";
import { FocusedHeading } from "@/components/booking/focused-heading";
import { ButtonLink } from "@/components/ui/button-link";
import { referencePattern } from "@/features/retreats/schema";

export const metadata: Metadata = { title: "Request received", robots: { index: false, follow: false } };

type Props = PageProps<"/retreats/request/sent">;

async function Reference({ searchParams }: Props) {
  const { reference } = await searchParams;
  if (typeof reference !== "string" || !referencePattern.test(reference)) return null;
  return (
    <p className="border-taupe mt-8 border-y py-6">
      <span className="text-mushroom-dark block text-sm">Your reference</span>
      <span className="mt-1 block font-serif text-3xl">{reference}</span>
    </p>
  );
}

export default function RequestSentPage(props: Props) {
  return (
    <div className="shell py-20 md:py-28">
      <div className="max-w-xl">
        <FocusedHeading className="text-title">Your request is recorded</FocusedHeading>
        <p className="text-cocoa mt-5 text-lg leading-relaxed">
          This is not a confirmed booking. The studio would now review your dates and prepare a proposal.
        </p>
        <Suspense>
          <Reference {...props} />
        </Suspense>
        <p className="text-mushroom-dark mt-8 leading-relaxed">
          No email is sent in this demo, so keep the reference if you want to find the request in the admin.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/admin/retreats">See it in the admin demo</ButtonLink>
          <ButtonLink href="/retreats" variant="outline">
            Back to retreats
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
