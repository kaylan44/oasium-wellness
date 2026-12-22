import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageLoading } from "@/components/booking/checkout-layout";
import { FilterLink } from "@/components/public/filter-link";
import { getActivities } from "@/features/catalogue/queries";
import { getAvailability } from "@/features/sessions/queries";
import { addDays, formatPrice, formatShortDate, formatTime, isDate, studioDay } from "@/lib/format";

export const metadata: Metadata = { title: "Choose a Time", robots: { index: false } };

type Props = PageProps<"/book/session/[slug]">;
const DAYS = 7;

async function SlotPicker({ params, searchParams }: Props) {
  await connection();
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const activity = (await getActivities()).find((item) => item.slug === slug && item.format === "individual");
  if (!activity) notFound();

  const today = studioDay(new Date());
  const from = isDate(query.from) && query.from > today ? query.from : today;
  const staff = activity.staff.find((person) => person.slug === query.staff);
  const href = (options: { staff?: string; from?: string }) => {
    const search = new URLSearchParams();
    if (options.staff) search.set("staff", options.staff);
    if (options.from && options.from > today) search.set("from", options.from);
    return `/book/session/${slug}${search.size ? `?${search}` : ""}`;
  };
  const checkout = (slot: string) => {
    const search = new URLSearchParams({ at: slot });
    if (staff) search.set("staff", staff.slug);
    return `/book/session/${slug}/checkout?${search}`;
  };

  return (
    <div className="shell py-14 md:py-20">
      <h1 className="text-title">{activity.name}</h1>
      <p className="text-mushroom-dark mt-3 tabular-nums">
        {activity.duration_minutes} minutes, {formatPrice(activity.price_cents)}
      </p>

      <h2 className="mt-12 text-3xl">With whom?</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        <li>
          <FilterLink href={href({ from })} active={!staff}>
            Anyone available
          </FilterLink>
        </li>
        {activity.staff.map((person) => (
          <li key={person.slug}>
            <FilterLink href={href({ staff: person.slug, from })} active={person === staff}>
              {person.name}
            </FilterLink>
          </li>
        ))}
      </ul>
      {!staff && (
        <p className="text-mushroom-dark mt-3 text-sm">
          We will assign the qualified person who is least busy that day.
        </p>
      )}

      <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl">When?</h2>
          <p className="text-mushroom-dark mt-1 text-sm">All times are Bali time.</p>
        </div>
        <nav aria-label="Week" className="flex gap-6 text-sm">
          {from > today && (
            <Link
              href={href({ staff: staff?.slug, from: addDays(from, -DAYS) })}
              scroll={false}
              className="py-3 underline underline-offset-4"
            >
              Previous 7 days
            </Link>
          )}
          <Link
            href={href({ staff: staff?.slug, from: addDays(from, DAYS) })}
            scroll={false}
            className="py-3 underline underline-offset-4"
          >
            Next 7 days
          </Link>
        </nav>
      </div>
      <Suspense key={`${staff?.slug}-${from}`} fallback={<PageLoading label="Loading free times…" />}>
        <Week activity={slug} staff={staff?.slug} from={from} checkout={checkout} />
      </Suspense>
    </div>
  );
}

async function Week(props: {
  activity: string;
  staff?: string;
  from: string;
  checkout: (slot: string) => string;
}) {
  const days = await getAvailability({ ...props, days: DAYS });
  return (
    <ul className="border-taupe mt-4 border-t">
      {days.map((day) => (
        <li key={day.date} className="border-taupe grid gap-3 border-b py-5 md:grid-cols-[10rem_1fr]">
          <h3 className="pt-2 text-xl">{formatShortDate(day.date)}</h3>
          {day.slots.length === 0 ? (
            <p className="text-mushroom-dark py-2.5 text-sm">No free time</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-2">
              {day.slots.map((slot) => (
                <li key={slot}>
                  <Link
                    href={props.checkout(slot)}
                    prefetch={false}
                    className="border-taupe rounded-soft hover:bg-espresso hover:text-cream flex min-h-11 items-center justify-center border text-sm tabular-nums transition-colors"
                  >
                    <span className="sr-only">{formatShortDate(day.date)} at </span>
                    {formatTime(slot)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function BookSessionPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading label="Loading free times…" />}>
      <SlotPicker {...props} />
    </Suspense>
  );
}
