import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { CheckoutForm } from "@/components/booking/checkout-form";
import { CheckoutLayout, PageLoading, Unavailable } from "@/components/booking/checkout-layout";
import { BookingSummary } from "@/components/booking/summary";
import { ButtonLink } from "@/components/ui/button-link";
import { getActivities } from "@/features/catalogue/queries";
import { getAvailability } from "@/features/sessions/queries";
import { formatPrice, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Book a Session", robots: { index: false } };

type Props = PageProps<"/book/session/[slug]/checkout">;

async function SessionCheckout({ params, searchParams }: Props) {
  await connection();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const activity = (await getActivities()).find((item) => item.slug === slug && item.format === "individual");
  if (!activity) notFound();

  const staff = activity.staff.find((person) => person.slug === query.staff);
  const at = z.iso.datetime().safeParse(query.at);
  // Someone unknown in the address must not silently become "anyone".
  const valid = at.success && (query.staff === undefined || staff !== undefined);
  const [day] = valid
    ? await getAvailability({
        activity: slug,
        staff: staff?.slug,
        from: studioDay(new Date(at.data)),
        days: 1,
      })
    : [];
  const startsAt = valid ? new Date(at.data).toISOString() : "";
  const chooseAgainHref = `/book/session/${slug}${staff ? `?staff=${staff.slug}` : ""}`;

  if (!day?.slots.includes(startsAt)) {
    return (
      <Unavailable
        title="This time is no longer free"
        text="Someone may have just booked it, or it is too soon to prepare. Other times are open."
        action={<ButtonLink href={chooseAgainHref}>See other times</ButtonLink>}
      />
    );
  }

  const endsAt = new Date(Date.parse(startsAt) + activity.duration_minutes * 60_000).toISOString();
  return (
    <CheckoutLayout
      summary={
        <BookingSummary
          activity={activity.name}
          staff={staff?.name ?? "Assigned by the studio when you confirm"}
          startsAt={startsAt}
          endsAt={endsAt}
          priceCents={activity.price_cents}
        />
      }
    >
      <CheckoutForm
        target={{ type: "individual", activity: slug, startsAt, staff: staff?.slug ?? null }}
        price={formatPrice(activity.price_cents)}
        chooseAgainHref={chooseAgainHref}
      />
    </CheckoutLayout>
  );
}

export default function SessionCheckoutPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading label="Loading your session…" />}>
      <SessionCheckout {...props} />
    </Suspense>
  );
}
