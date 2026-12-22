import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PhotoFrame } from "@/components/public/photo-frame";
import { SessionList, SessionListFallback } from "@/components/public/session-list";
import { ButtonLink } from "@/components/ui/button-link";
import { getActivities } from "@/features/catalogue/queries";
import { getNextAvailability } from "@/features/sessions/queries";
import { formatLongDate, formatPrice, formatTime } from "@/lib/format";
import { photoFor } from "@/lib/photos";

type Props = PageProps<"/activities/[slug]">;

export async function generateStaticParams() {
  return (await getActivities()).map(({ slug }) => ({ slug }));
}

async function findActivity(params: Props["params"]) {
  const { slug } = await params;
  return (await getActivities()).find((activity) => activity.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const activity = await findActivity(params);
  return { title: activity.name, description: activity.summary };
}

async function NextAvailability({ slug }: { slug: string }) {
  await connection();
  const days = await getNextAvailability(slug);
  if (days.length === 0) return <p className="text-mushroom-dark">No free time in the coming week.</p>;
  return (
    <ul className="border-taupe border-t">
      {days.map(({ date, slots }) => (
        <li key={date} className="border-taupe grid gap-3 border-b py-6 md:grid-cols-[1fr_2fr]">
          <h3 className="pt-1.5 text-2xl">{formatLongDate(date)}</h3>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-y-1 tabular-nums">
            {slots.map((slot) => (
              <li key={slot}>
                <Link
                  href={`/book/session/${slug}/checkout?at=${encodeURIComponent(slot)}`}
                  className="hover:text-clay-dark flex min-h-11 items-center underline underline-offset-4 transition-colors"
                >
                  <time dateTime={slot}>{formatTime(slot)}</time>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default async function ActivityPage({ params }: Props) {
  const activity = await findActivity(params);
  const isGroup = activity.format === "group";
  const facts = [
    { label: "Duration", value: `${activity.duration_minutes} minutes` },
    { label: "Price", value: formatPrice(activity.price_cents) },
    { label: "Format", value: isGroup ? `Group, up to ${activity.capacity} people` : "Individual session" },
    ...(activity.level ? [{ label: "Level", value: activity.level }] : []),
  ];

  return (
    <>
      <div className="shell grid gap-12 py-14 md:grid-cols-2 md:gap-16 md:py-20">
        <PhotoFrame
          photo={photoFor(activity.image, activity.slug, activity.category.slug)}
          sizes="(min-width: 768px) 45vw, 92vw"
          preload
          className="aspect-[4/5]"
        />
        <div className="md:pt-10">
          <Link
            href={`/activities?category=${activity.category.slug}`}
            className="text-clay-dark inline-block py-2 text-sm underline underline-offset-4"
          >
            {activity.category.name}
          </Link>
          <h1 className="mt-3 text-5xl md:text-7xl">{activity.name}</h1>
          <p className="text-cocoa mt-6 max-w-lg text-lg leading-relaxed">{activity.description}</p>
          <dl className="border-taupe mt-10 border-t">
            {facts.map((fact) => (
              <div key={fact.label} className="border-taupe flex justify-between gap-6 border-b py-4">
                <dt className="text-mushroom-dark">{fact.label}</dt>
                <dd className="text-right tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink
            href={isGroup ? `/book?activity=${activity.slug}` : `/book/session/${activity.slug}`}
            className="mt-8 w-full sm:w-auto"
          >
            {isGroup ? "Choose a class" : "Choose a time"}
          </ButtonLink>
          <h2 className="mt-10 text-2xl">{isGroup ? "Taught by" : "Offered by"}</h2>
          <ul className="mt-3">
            {activity.staff.map((person) => (
              <li key={person.slug}>
                <Link
                  href={`/team/${person.slug}`}
                  className="hover:text-clay-dark inline-block py-1.5 underline underline-offset-4 transition-colors"
                >
                  {person.name}
                </Link>
                <span className="text-mushroom-dark">, {person.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section className="bg-cream">
        <div className="shell py-20 md:py-28">
          <h2 className="text-title">{isGroup ? "Upcoming classes" : "Next free times"}</h2>
          <p className="text-mushroom-dark mt-3 mb-10">All times are Bali time.</p>
          <Suspense fallback={<SessionListFallback rows={3} />}>
            {isGroup ? (
              <SessionList activity={activity.slug} limit={6} empty="No class is scheduled at the moment." />
            ) : (
              <NextAvailability slug={activity.slug} />
            )}
          </Suspense>
        </div>
      </section>
    </>
  );
}
