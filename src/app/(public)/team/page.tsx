import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/public/page-header";
import { Portrait } from "@/components/public/portrait";
import { getStaff } from "@/features/catalogue/queries";

export const metadata: Metadata = {
  title: "Our Team",
  description: "The teachers, therapists and coaches of Oasium Wellness.",
};

export default async function TeamPage() {
  const staff = await getStaff();
  return (
    <>
      <PageHeader
        tone="sage"
        title="Our team"
        intro="Teachers, therapists and coaches who share the same unhurried way of working."
      />
      <div className="shell py-16 md:py-24">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-3">
          {staff.map((person) => (
            <li key={person.slug}>
              <Link href={`/team/${person.slug}`} className="group block">
                <Portrait
                  person={person}
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="aspect-square"
                  zoom
                />
                <h2 className="mt-4 text-2xl">{person.name}</h2>
                <p className="text-mushroom-dark mt-1 text-sm">{person.role}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
