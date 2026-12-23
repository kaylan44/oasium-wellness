import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import logo from "@/assets/logo.png";
import { SearchBar } from "@/components/booking/search-bar";
import { PhotoFrame } from "@/components/public/photo-frame";
import { Portrait } from "@/components/public/portrait";
import { SessionList, SessionListFallback } from "@/components/public/session-list";
import { ButtonLink } from "@/components/ui/button-link";
import { getActivities, getCategories, getRetreats, getStaff, getStudio } from "@/features/catalogue/queries";
import { formatDateRange, formatOpeningHours, formatPrice } from "@/lib/format";
import { photoFor, photos } from "@/lib/photos";

const testimonials = [
  {
    quote: "I came for one class and stayed for tea. I slept better that night than I had in weeks.",
    name: "Anna K.",
  },
  {
    quote: "Nobody corrected me loudly, nobody rushed me. I finally understood what my breath was for.",
    name: "Daniel N.",
  },
];

/** Two wide images, then three: the layout follows the five seeded categories. */
const categorySpans = ["md:col-span-7", "md:col-span-5", "md:col-span-4", "md:col-span-4", "md:col-span-4"];

export default async function HomePage() {
  const [activities, categories, staff, retreats, studio] = await Promise.all([
    getActivities(),
    getCategories(),
    getStaff(),
    getRetreats(),
    getStudio(),
  ]);

  return (
    <>
      <section className="on-dark bg-espresso text-cream relative isolate">
        <PhotoFrame
          photo={photos.sunrise}
          position="object-[50%_18%]"
          sizes="100vw"
          preload
          className="!absolute inset-0 -z-10"
        />
        <div className="from-espresso/90 via-espresso/60 to-espresso/25 md:via-espresso/45 md:to-espresso/15 absolute inset-0 -z-10 bg-linear-to-t" />
        <div className="shell flex min-h-[min(48rem,calc(100dvh-4.5rem))] flex-col justify-end pt-32 pb-10 md:pb-14">
          <h1 className="text-display max-w-[11ch]">
            A softer way to <em>reconnect.</em>
          </h1>
          <p className="mt-6 max-w-md leading-relaxed">
            Movement, mindfulness and restoration in a small studio in Singapore. Come as you are, and leave a
            little lighter.
          </p>
          <SearchBar activities={activities} horizonDays={studio.horizon_days} className="mt-10" />
          <Link href="/activities" className="mt-5 self-start py-2 text-sm underline underline-offset-4">
            Or explore all experiences first
          </Link>
        </div>
      </section>

      <section className="bg-forest text-cream">
        <div className="shell grid gap-8 py-18 md:grid-cols-12 md:py-32">
          <h2 className="text-title md:col-span-7">
            We made a place where nothing is rushed, and nobody is asked to perform.
          </h2>
          <Image
            src={logo}
            alt=""
            sizes="176px"
            className="-order-1 size-28 md:order-none md:col-span-5 md:col-start-8 md:size-44"
          />
          <p className="text-cream/90 leading-relaxed md:col-span-5 md:col-start-8">
            Classes stay small enough for a teacher to know your name. Treatments begin with a conversation.
            Between the two, there is tea, shade and as much time as you need.
          </p>
        </div>
      </section>

      <section className="shell py-18 md:py-32">
        <h2 className="text-title">Five ways in</h2>
        <ul className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-12">
          {categories.map((category, index) => (
            <li key={category.slug} className={categorySpans[index % categorySpans.length]}>
              <Link href={`/activities?category=${category.slug}`} className="group block">
                <PhotoFrame
                  photo={photoFor(category.image, category.slug)}
                  sizes="(min-width: 768px) 55vw, 92vw"
                  className={index < 2 ? "h-72 md:h-[27rem]" : "h-72 md:h-80"}
                  zoom
                />
                <h3 className="mt-4 text-3xl">{category.name}</h3>
                <p className="text-mushroom-dark mt-1">{category.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-blush">
        <div className="shell grid gap-10 py-18 lg:grid-cols-[1fr_2fr] lg:py-32">
          <div>
            <h2 className="text-title">This week in the hall</h2>
            <p className="text-cocoa mt-5 max-w-xs leading-relaxed">
              The next classes with places left. All times are Singapore time.
            </p>
          </div>
          <Suspense fallback={<SessionListFallback rows={5} />}>
            <SessionList
              limit={5}
              onlyOpen
              empty="No class with free places right now. Please check back soon."
            />
          </Suspense>
        </div>
      </section>

      <section className="grid md:grid-cols-2">
        <PhotoFrame
          photo={photos.lounge}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="min-h-96 md:min-h-[42rem]"
        />
        <div className="bg-sage flex flex-col justify-center px-5 md:px-[6vw] py-20">
          <h2 className="text-title">Stone, linen and late light</h2>
          <p className="text-cocoa mt-6 max-w-md leading-relaxed">
            One practice hall, a quiet room and two treatment rooms around a planted courtyard. Everything is
            within a few steps, so the day never feels like a schedule.
          </p>
          <ButtonLink href="/studio" variant="forest" className="mt-10 self-start">
            Discover the studio
          </ButtonLink>
        </div>
      </section>

      <section className="shell py-18 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="text-title max-w-[16ch]">The people who hold the space</h2>
          <Link href="/team" className="text-terracotta py-2 underline underline-offset-4">
            Meet the whole team
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {staff.slice(0, 4).map((person) => (
            <li key={person.slug}>
              <Link href={`/team/${person.slug}`} className="group block">
                <Portrait
                  person={person}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="aspect-square"
                  zoom
                />
                <h3 className="mt-4 text-2xl">{person.name}</h3>
                <p className="text-mushroom-dark text-sm">{person.role}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="on-dark bg-terracotta text-cream">
        <div className="shell py-18 md:py-32">
          <h2 className="text-title max-w-[18ch]">Retreats, for when an hour is not enough</h2>
          <ul className="border-blush/40 mt-12 border-t">
            {retreats.map((retreat) => (
              <li key={retreat.slug} className="border-blush/40 border-b">
                <Link
                  href={`/retreats/${retreat.slug}`}
                  className="grid gap-2 py-8 transition-colors hover:bg-cream/5 md:grid-cols-[1.4fr_1.4fr_12rem] md:items-baseline md:gap-8"
                >
                  <h3 className="text-3xl">{retreat.name}</h3>
                  <span className="text-blush">{retreat.summary}</span>
                  <span className="text-blush text-sm tabular-nums md:text-right">
                    {retreat.sessions[0]
                      ? formatDateRange(retreat.sessions[0].starts_on, retreat.sessions[0].ends_on)
                      : "New dates soon"}
                    <span className="block">from {formatPrice(retreat.price_cents)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-blush">
        <div className="shell py-18 md:py-32">
          <h2 className="sr-only">Testimonials</h2>
          <div className="grid gap-14 md:grid-cols-2">
            {testimonials.map((item) => (
              <figure key={item.name}>
                <blockquote className="font-serif text-3xl leading-snug italic">{item.quote}</blockquote>
                <figcaption className="text-cocoa mt-5 text-sm">{item.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="on-dark bg-forest text-cream">
        <div className="shell flex flex-col gap-8 py-20 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-title">Find your way here</h2>
            <p className="text-cream/90 mt-4 leading-relaxed">
              {studio.address}
              {formatOpeningHours(studio.hours).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <ButtonLink href="/contact" variant="light">
            Plan your visit
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
