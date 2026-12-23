import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoFrame } from "@/components/public/photo-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { getRetreats } from "@/features/catalogue/queries";
import { formatDateRange, formatPrice, plural } from "@/lib/format";
import { photoFor } from "@/lib/photos";

type Props = PageProps<"/retreats/[slug]">;

export async function generateStaticParams() {
  return (await getRetreats()).map(({ slug }) => ({ slug }));
}

async function findRetreat(params: Props["params"]) {
  const { slug } = await params;
  return (await getRetreats()).find((retreat) => retreat.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const retreat = await findRetreat(params);
  return { title: retreat.name, description: retreat.summary };
}

function Links({ base, items }: { base: string; items: { slug: string; name: string }[] }) {
  return items.map((item) => (
    <Link
      key={item.slug}
      href={`${base}/${item.slug}`}
      className="hover:text-clay-dark block py-1 underline underline-offset-4 transition-colors"
    >
      {item.name}
    </Link>
  ));
}

export default async function RetreatPage({ params }: Props) {
  const retreat = await findRetreat(params);
  return (
    <>
      <div className="shell pt-20 pb-14 md:pt-28">
        <h1 className="text-display max-w-[14ch]">{retreat.name}</h1>
        <p className="text-cocoa mt-8 max-w-2xl text-lg leading-relaxed">{retreat.description}</p>
      </div>
      <div className="shell">
        <PhotoFrame
          photo={photoFor(retreat.image, retreat.slug)}
          sizes="(min-width: 1280px) 1170px, 92vw"
          preload
          className="aspect-[4/3] md:aspect-[21/9]"
        />
      </div>
      <div className="shell grid gap-16 py-20 md:grid-cols-[1.5fr_1fr] md:py-28">
        <section>
          <h2 className="text-title">Day by day</h2>
          <ol className="border-taupe mt-10 border-t">
            {retreat.program.map((day, index) => (
              <li key={day.title} className="border-taupe grid gap-2 border-b py-7 sm:grid-cols-[6rem_1fr]">
                <span className="text-mushroom-dark pt-1.5">Day {index + 1}</span>
                <div>
                  <h3 className="text-3xl">{day.title}</h3>
                  <p className="text-cocoa mt-2 leading-relaxed">{day.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <dl className="bg-sage h-fit space-y-7 p-8">
          <div>
            <dt className="text-cocoa text-sm">Dates</dt>
            <dd className="mt-1 tabular-nums">
              {retreat.sessions.length === 0 && "New dates soon"}
              {retreat.sessions.map((session) => (
                <span key={session.starts_on} className="block py-1">
                  {formatDateRange(session.starts_on, session.ends_on)}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-cocoa text-sm">Indicative price</dt>
            <dd className="mt-1 font-serif text-3xl">{formatPrice(retreat.price_cents)} per person</dd>
          </div>
          <div>
            <dt className="text-cocoa text-sm">Group size</dt>
            <dd className="mt-1">Up to {plural(retreat.group_size, "participant")}</dd>
          </div>
          <div>
            <dt className="text-cocoa text-sm">Led by</dt>
            <dd className="mt-1">
              <Links base="/team" items={retreat.staff} />
            </dd>
          </div>
          <div>
            <dt className="text-cocoa text-sm">Included activities</dt>
            <dd className="mt-1">
              <Links base="/activities" items={retreat.activities} />
            </dd>
          </div>
          <div>
            <dt className="sr-only">Next step</dt>
            <dd>
              <ButtonLink
                variant="forest"
                href={`/retreats/request?program=${retreat.slug}`}
                className="w-full"
              >
                Enquire about this retreat
              </ButtonLink>
              <p className="text-cocoa mt-3 text-sm">An enquiry is not a booking.</p>
            </dd>
          </div>
        </dl>
      </div>
    </>
  );
}
