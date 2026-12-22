import type { Metadata } from "next";
import { PhotoFrame } from "@/components/public/photo-frame";
import { ButtonLink } from "@/components/ui/button-link";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "The Studio",
  description: "The rooms, rhythm and philosophy of Oasium Wellness, a fictional studio in Bali.",
};

const rooms = [
  {
    name: "The practice hall",
    text: "Timber floors, linen curtains and open shutters. Yoga, pilates and movement classes take place here, with never more than sixteen people.",
  },
  {
    name: "The quiet room",
    text: "A low-lit space for meditation and breathwork, kept free of phones and conversation throughout the day.",
  },
  {
    name: "The treatment rooms",
    text: "Two private rooms with warm stone and soft light, prepared in advance so that every massage starts calmly.",
  },
];

export default function StudioPage() {
  return (
    <>
      <section className="shell py-20 md:py-28">
        <h1 className="text-display max-w-[12ch]">Built around stillness</h1>
        <p className="text-mushroom-dark mt-10 max-w-xl text-lg leading-relaxed md:ml-auto">
          Oasium brings yoga, meditation, massage, pilates and movement under one roof. The idea is simple:
          care for the body and the mind in the same place, at the same unhurried pace.
        </p>
      </section>
      <div className="shell grid gap-6 pb-20 md:grid-cols-12 md:pb-28">
        <PhotoFrame
          photo={photos.bath}
          sizes="(min-width: 768px) 60vw, 92vw"
          preload
          className="aspect-[4/3] md:col-span-8 md:aspect-auto md:h-[34rem]"
        />
        <PhotoFrame
          photo={photos.massage}
          sizes="(min-width: 768px) 30vw, 92vw"
          className="aspect-[4/3] md:col-span-4 md:mt-28 md:aspect-auto md:h-[27rem]"
        />
      </div>
      <section className="bg-sand">
        <div className="shell py-20 md:py-28">
          <h2 className="text-title">Three spaces, one rhythm</h2>
          <dl className="border-mushroom/50 mt-12 border-t">
            {rooms.map((room) => (
              <div key={room.name} className="border-mushroom/50 grid gap-3 border-b py-8 md:grid-cols-2">
                <dt className="font-serif text-3xl">{room.name}</dt>
                <dd className="text-cocoa max-w-lg leading-relaxed">{room.text}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href="/contact" className="mt-12">
            Plan your visit
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
