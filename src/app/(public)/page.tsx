import { ButtonLink } from "@/components/ui/button-link";

export default function HomePage() {
  return (
    <>
      <section className="plaster on-dark text-cream">
        <div className="shell flex min-h-[min(46rem,calc(100dvh-4.5rem))] flex-col justify-end pt-32 pb-14 md:pb-20">
          <h1 className="text-display max-w-[11ch]">
            A softer way to <em>reconnect.</em>
          </h1>
          <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md leading-relaxed">
              Movement, mindfulness and restoration in a small studio in Bali. Come as you are, and leave a
              little lighter.
            </p>
            <ButtonLink href="/studio" variant="light">
              Discover the studio
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="shell grid gap-8 py-24 md:grid-cols-12 md:py-36">
        <h2 className="text-title md:col-span-8">
          We made a place where nothing is rushed, and nobody is asked to perform.
        </h2>
        <p className="text-mushroom-dark leading-relaxed md:col-span-5 md:col-start-8">
          Classes stay small enough for a teacher to know your name. Treatments begin with a conversation.
          Between the two, there is tea, shade and as much time as you need.
        </p>
      </section>
    </>
  );
}
