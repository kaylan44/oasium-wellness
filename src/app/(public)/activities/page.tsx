import { PageHeader } from "@/components/public/page-header";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ActivityGrid } from "@/components/public/activity-grid";
import { FilterLink } from "@/components/public/filter-link";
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
                <FilterLink
                  href={filter.slug ? `/activities?category=${filter.slug}` : "/activities"}
                  active={active}
                >
                  {filter.name}
                </FilterLink>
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
    <>
      <PageHeader
        tone="blush"
        title="Activities"
        intro="Join a small group class, or take an hour that is only yours. Every level is welcome unless a class says otherwise."
      />
      <div className="shell py-12 md:py-20">
        <Suspense fallback={<Listing />}>
          <FilteredActivities searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
