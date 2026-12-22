import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageLoading, Unavailable } from "@/components/booking/checkout-layout";
import { FocusedHeading } from "@/components/booking/focused-heading";
import { BookingSummary } from "@/components/booking/summary";
import { ButtonLink } from "@/components/ui/button-link";
import { getConfirmation } from "@/features/bookings/queries";

export const metadata: Metadata = {
  title: "Your Booking",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const headings = {
  confirmed: "Your place is confirmed",
  cancelled: "This booking was cancelled",
  completed: "This session has taken place",
  no_show: "This session has taken place",
};

async function Confirmation({ params }: { params: PageProps<"/booking/[id]">["params"] }) {
  await connection();
  const booking = await getConfirmation((await params).id);
  if (!booking) {
    return (
      <Unavailable
        title="This booking no longer exists"
        text="The demo is reset every night, and all bookings made by visitors are erased."
        action={<ButtonLink href="/book">Book a session</ButtonLink>}
      />
    );
  }
  return (
    <div className="shell grid gap-12 py-16 md:grid-cols-[1fr_22rem] md:py-24 lg:gap-20">
      <div>
        <FocusedHeading className="text-title">{headings[booking.status]}</FocusedHeading>
        <p className="text-mushroom-dark mt-10 text-sm">Booking reference</p>
        <p className="mt-1 text-2xl tracking-wide tabular-nums">{booking.reference}</p>
        <p className="text-cocoa mt-8 max-w-md leading-relaxed">
          No email is sent, so note this reference or keep this page open. It stays available until the
          nightly reset, at 02:00 Bali time.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Back to the homepage</ButtonLink>
          <ButtonLink href="/admin" variant="outline">
            Open the admin demo
          </ButtonLink>
        </div>
      </div>
      <BookingSummary
        activity={booking.activity.name}
        staff={booking.staff.name}
        startsAt={booking.starts_at}
        endsAt={booking.ends_at}
        priceCents={booking.price_cents}
      >
        <p className="text-cocoa mt-4 text-sm">
          {booking.status === "cancelled"
            ? "The simulated payment was voided."
            : "Simulated payment, nothing was charged."}
        </p>
      </BookingSummary>
    </div>
  );
}

export default function ConfirmationPage({ params }: PageProps<"/booking/[id]">) {
  return (
    <Suspense fallback={<PageLoading label="Loading your booking…" />}>
      <Confirmation params={params} />
    </Suspense>
  );
}
