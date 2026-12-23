import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/public/page-header";
import { PhotoFrame } from "@/components/public/photo-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { getRetreats } from "@/features/catalogue/queries";
import { formatDateRange, formatPrice, plural } from "@/lib/format";
import { photoFor } from "@/lib/photos";

export const metadata: Metadata = {
  title: "Retreats",
  description: "Small-group wellness programmes of two to five days, organised by the studio in Singapore.",
};

export default async function RetreatsPage() {
  const retreats = await getRetreats();
  return (
    <>
      <PageHeader
        tone="terracotta"
        title="Retreats"
        intro="Programmes of a few days, in small groups, led by our own team. Accommodation is not included, so you stay wherever feels right."
      />
      <div className="shell py-16 md:py-24">
        <ul className="grid gap-20 md:gap-28">
          {retreats.map((retreat, index) => (
            <li key={retreat.slug}>
              <Link
                href={`/retreats/${retreat.slug}`}
                className="group grid gap-8 md:grid-cols-12 md:items-center md:gap-12"
              >
                <PhotoFrame
                  photo={photoFor(retreat.image, retreat.slug)}
                  sizes="(min-width: 768px) 55vw, 92vw"
                  className={`aspect-[4/3] md:col-span-7 ${index % 2 ? "md:order-2" : ""}`}
                  zoom
                />
                <div className="md:col-span-5">
                  <h2 className="text-title">{retreat.name}</h2>
                  <p className="text-cocoa mt-4 text-lg leading-relaxed">{retreat.summary}</p>
                  <p className="mt-6 tabular-nums">
                    {plural(retreat.duration_days, "day")}, from {formatPrice(retreat.price_cents)} per person
                  </p>
                  <p className="text-mushroom-dark mt-1 tabular-nums">
                    {retreat.sessions[0]
                      ? `Next: ${formatDateRange(retreat.sessions[0].starts_on, retreat.sessions[0].ends_on)}`
                      : "New dates soon"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <section className="bg-blush mt-24 flex flex-col gap-8 p-8 md:flex-row md:items-end md:justify-between md:p-14">
          <div>
            <h2 className="text-title">A retreat of your own</h2>
            <p className="text-cocoa mt-4 max-w-lg leading-relaxed">
              Bring your group, your dates and your ideas. We prepare a programme around them.
            </p>
          </div>
          <ButtonLink href="/retreats/request" className="shrink-0">
            Request a custom retreat
          </ButtonLink>
        </section>
      </div>
    </>
  );
}
