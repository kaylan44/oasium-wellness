import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterLink } from "@/components/public/filter-link";
import { SessionList, SessionListFallback } from "@/components/public/session-list";
import { getActivities } from "@/features/catalogue/queries";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Book a Session",
  description: "Book a group class or an individual session at Oasium Wellness. Demo with simulated payment.",
};

async function GroupClasses({ searchParams }: { searchParams: PageProps<"/book">["searchParams"] }) {
  const { activity } = await searchParams;
  const classes = (await getActivities()).filter((item) => item.format === "group");
  const current = classes.find((item) => item.slug === activity);
  return (
    <>
      <nav aria-label="Filter classes" className="mb-10">
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterLink href="/book" active={!current}>
              All classes
            </FilterLink>
          </li>
          {classes.map((item) => (
            <li key={item.slug}>
              <FilterLink href={`/book?activity=${item.slug}`} active={item === current}>
                {item.name}
              </FilterLink>
            </li>
          ))}
        </ul>
      </nav>
      <Suspense key={current?.slug ?? "all"} fallback={<SessionListFallback rows={8} />}>
        <SessionList activity={current?.slug} limit={20} empty="No class is scheduled at the moment." />
      </Suspense>
    </>
  );
}

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const individual = (await getActivities()).filter((item) => item.format === "individual");
  return (
    <>
      <div className="shell py-20 md:py-24">
        <h1 className="text-display">Book a session</h1>
        <p className="text-mushroom-dark mt-8 max-w-xl text-lg leading-relaxed">
          Take a place in a class, or choose a time that is only yours. Payment is simulated, and all times
          are Bali time.
        </p>
      </div>
      <section className="bg-sand">
        <div className="shell py-16 md:py-20">
          <h2 className="text-title">Individual sessions</h2>
          <ul className="border-mushroom/50 mt-8 border-t">
            {individual.map((item) => (
              <li key={item.slug} className="border-mushroom/50 border-b">
                <Link
                  href={`/book/session/${item.slug}`}
                  className="hover:bg-ivory/50 grid gap-1 py-5 transition-colors md:grid-cols-[1.2fr_1.5fr_8rem] md:items-baseline md:gap-8"
                >
                  <span className="font-serif text-2xl underline decoration-1 underline-offset-4">
                    {item.name}
                  </span>
                  <span className="text-cocoa">{item.summary}</span>
                  <span className="text-sm tabular-nums md:text-right">
                    {item.duration_minutes} min, {formatPrice(item.price_cents)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="shell py-16 md:py-20">
        <h2 className="text-title mb-8">Group classes</h2>
        <Suspense fallback={<SessionListFallback rows={8} />}>
          <GroupClasses searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
