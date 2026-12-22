import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/booking/checkout-form";
import { CheckoutLayout, PageLoading, Unavailable } from "@/components/booking/checkout-layout";
import { BookingSummary } from "@/components/booking/summary";
import { ButtonLink } from "@/components/ui/button-link";
import { getBookableSession } from "@/features/sessions/queries";
import { formatPrice, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Book a Class", robots: { index: false } };

async function ClassCheckout({ params }: { params: PageProps<"/book/class/[id]">["params"] }) {
  // Places change with every booking: never prerender or cache this.
  await connection();
  const { id } = await params;
  const session = await getBookableSession(id);
  if (!session || session.remaining === 0) {
    return (
      <Unavailable
        title={session ? "This class is full" : "This class can no longer be booked"}
        text="Classes change every day, and the demo is reset every night. There are more to choose from."
        action={<ButtonLink href="/book">See upcoming classes</ButtonLink>}
      />
    );
  }
  return (
    <CheckoutLayout
      summary={
        <BookingSummary
          activity={session.activity.name}
          staff={session.staff.name}
          startsAt={session.starts_at}
          endsAt={session.ends_at}
          priceCents={session.price_cents}
        >
          <p className="text-cocoa mt-4 text-sm">{plural(session.remaining, "place")} left</p>
        </BookingSummary>
      }
    >
      <CheckoutForm
        target={{ type: "class", sessionId: session.id }}
        price={formatPrice(session.price_cents)}
        chooseAgainHref={`/book?activity=${session.activity.slug}`}
      />
    </CheckoutLayout>
  );
}

export default function BookClassPage({ params }: PageProps<"/book/class/[id]">) {
  return (
    <Suspense fallback={<PageLoading label="Loading your class…" />}>
      <ClassCheckout params={params} />
    </Suspense>
  );
}
