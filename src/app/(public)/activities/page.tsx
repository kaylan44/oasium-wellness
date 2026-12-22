import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActivityGrid } from "@/components/public/activity-grid";
import { getActivities, getCategories } from "@/features/catalogue/queries";

export const metadata: Metadata = {
  title: "Activities",
  description: "Yoga, meditation, massage, pilates and movement: group classes and individual sessions.",
};

async function FilteredActivities({
  searchParams,
}: {
  searchParams: PageProps<"/activities">["searchParams"];
}) {
  const { category } = await searchParams;
  return <Listing selected={typeof category === "string" ? category : undefined} />;
}

async function Listing({ selected }: { selected?: string }) {
  const [categories, activities] = await Promise.all([getCategories(), getActivities()]);
  const current = categories.find((category) => category.slug === selected);
  const filters = [{ slug: undefined, name: "All" }, ...categories];
  return (
    <>
      <nav aria-label="Filter by category" className="mb-12">
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = filter.slug === current?.slug;
            return (
              <li key={filter.name}>
                <Link
                  href={filter.slug ? `/activities?category=${filter.slug}` : "/activities"}
                  aria-current={active ? "true" : undefined}
                  scroll={false}
                  className={`rounded-soft flex min-h-11 items-center border px-4 text-sm transition-colors ${
                    active ? "border-espresso bg-espresso text-cream" : "border-taupe hover:bg-sand"
                  }`}
                >
                  {filter.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <ActivityGrid
        activities={current ? activities.filter((a) => a.category.slug === current.slug) : activities}
      />
    </>
  );
}

export default function ActivitiesPage({ searchParams }: PageProps<"/activities">) {
  return (
    <div className="shell py-20 md:py-28">
      <h1 className="text-display">Activities</h1>
      <p className="text-mushroom-dark mt-8 mb-14 max-w-xl text-lg leading-relaxed">
        Join a small group class, or take an hour that is only yours. Every level is welcome unless a class
        says otherwise.
      </p>
      <Suspense fallback={<Listing />}>
        <FilteredActivities searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
