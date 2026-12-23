import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Portrait } from "@/components/public/portrait";
import { SessionList, SessionListFallback } from "@/components/public/session-list";
import { getStaff } from "@/features/catalogue/queries";

type Props = PageProps<"/team/[slug]">;

export async function generateStaticParams() {
  return (await getStaff()).map(({ slug }) => ({ slug }));
}

async function findPerson(params: Props["params"]) {
  const { slug } = await params;
  return (await getStaff()).find((person) => person.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = await findPerson(params);
  return { title: person.name, description: `${person.role} at Oasium Wellness. ${person.bio}` };
}

export default async function StaffPage({ params }: Props) {
  const person = await findPerson(params);
  const details = [
    { label: "Specialties", values: person.specialties },
    { label: "Training", values: person.certifications },
    { label: "Languages", values: person.languages },
  ].filter((detail) => detail.values.length > 0);

  return (
    <>
      <div className="shell grid gap-12 py-14 md:grid-cols-[1fr_1.5fr] md:gap-16 md:py-20">
        <Portrait
          person={person}
          sizes="(min-width: 768px) 40vw, 100vw"
          className="aspect-square w-full self-start"
          preload
        />
        <div className="md:pt-10">
          <h1 className="text-5xl md:text-7xl">{person.name}</h1>
          <p className="text-mushroom-dark mt-3">{person.role}</p>
          <p className="text-cocoa mt-8 max-w-lg text-lg leading-relaxed">{person.bio}</p>
          <dl className="border-taupe mt-10 border-t">
            {details.map((detail) => (
              <div
                key={detail.label}
                className="border-taupe grid gap-1 border-b py-4 sm:grid-cols-[1fr_2fr]"
              >
                <dt className="text-mushroom-dark">{detail.label}</dt>
                <dd>{detail.values.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-10 text-2xl">Sessions offered</h2>
          <ul className="mt-3 flex flex-wrap gap-x-6">
            {person.activities.map((activity) => (
              <li key={activity.slug}>
                <Link
                  href={`/activities/${activity.slug}`}
                  className="hover:text-clay-dark inline-block py-1.5 underline underline-offset-4 transition-colors"
                >
                  {activity.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <section className="bg-blush">
        <div className="shell py-20 md:py-28">
          <h2 className="text-title mb-10">Upcoming classes</h2>
          <Suspense fallback={<SessionListFallback rows={3} />}>
            <SessionList
              staff={person.slug}
              limit={5}
              empty="No group class is scheduled. See the individual sessions offered above for free times."
            />
          </Suspense>
        </div>
      </section>
    </>
  );
}
