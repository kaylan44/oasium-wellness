import type { Metadata } from "next";
import Link from "next/link";
import { Monogram } from "@/components/public/monogram";
import { getStaff } from "@/features/catalogue/queries";

export const metadata: Metadata = {
  title: "Our Team",
  description: "The fictional teachers, therapists and coaches of Oasium Wellness.",
};

export default async function TeamPage() {
  const staff = await getStaff();
  return (
    <div className="shell py-20 md:py-28">
      <h1 className="text-display">Our team</h1>
      <p className="text-mushroom-dark mt-8 mb-14 max-w-xl text-lg leading-relaxed">
        Teachers, therapists and coaches who share the same unhurried way of working. Every profile here is
        fictional.
      </p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {staff.map((person) => (
          <li key={person.slug}>
            <Link href={`/team/${person.slug}`} className="group block">
              <Monogram name={person.name} className="aspect-[4/5]" />
              <h2 className="mt-4 text-2xl">{person.name}</h2>
              <p className="text-mushroom-dark mt-1 text-sm">{person.role}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
