import type { StaticImageData } from "next/image";
import balance from "@/assets/photos/balance.jpg";
import bath from "@/assets/photos/bath.jpg";
import beach from "@/assets/photos/beach.jpg";
import core from "@/assets/photos/core.jpg";
import group from "@/assets/photos/group.jpg";
import lounge from "@/assets/photos/lounge.jpg";
import massageHands from "@/assets/photos/massage-hands.jpg";
import massage from "@/assets/photos/massage.jpg";
import meditation from "@/assets/photos/meditation.jpg";
import movement from "@/assets/photos/movement.jpg";
import palmShadows from "@/assets/photos/palm-shadows.jpg";
import pilates from "@/assets/photos/pilates.jpg";
import sunrise from "@/assets/photos/sunrise.jpg";
import warrior from "@/assets/photos/warrior.jpg";
import yoga from "@/assets/photos/yoga.jpg";

export type Photo = { src: StaticImageData; alt: string };

/** The image library. Its keys are the values stored in the database `image` columns. */
export const photos = {
  balance: { src: balance, alt: "Two people holding an arm balance on mats" },
  beach: { src: beach, alt: "Small group in tree pose on a misty beach" },
  core: { src: core, alt: "Person doing a controlled core exercise on a mat" },
  group: { src: group, alt: "Group training on mats in a bright industrial hall" },
  warrior: { src: warrior, alt: "Person reaching upwards in a warrior pose" },
  bath: { src: bath, alt: "Freestanding stone bath beside a rough plaster wall" },
  lounge: { src: lounge, alt: "Rattan chair in a dim lounge opening onto a planted courtyard" },
  "massage-hands": { src: massageHands, alt: "Hands massaging a person's back" },
  massage: { src: massage, alt: "Warm oil poured into an open palm" },
  meditation: { src: meditation, alt: "Seated person holding a brass singing bowl" },
  movement: { src: movement, alt: "Person stretching in downward dog on a wooden floor" },
  "palm-shadows": { src: palmShadows, alt: "Palm leaf shadows across a warm clay wall" },
  pilates: { src: pilates, alt: "Person in a deep back stretch in a timber studio" },
  sunrise: { src: sunrise, alt: "Person meditating on a wooden deck in low golden light" },
  yoga: { src: yoga, alt: "Seated twist on a yoga mat in a bright room" },
} satisfies Record<string, Photo>;

type PhotoKey = keyof typeof photos;

const defaults: Record<string, PhotoKey> = {
  yoga: "yoga",
  meditation: "meditation",
  "massage-wellness": "massage",
  pilates: "pilates",
  "fitness-movement": "movement",
  "yin-yoga": "beach",
  "private-yoga": "sunrise",
  "pilates-flow": "balance",
  "relaxing-massage": "massage",
  "deep-tissue-massage": "massage-hands",
  "stillness-in-the-city": "bath",
  "move-and-restore": "movement",
  "the-breathing-space": "sunrise",
};

/** Stored image first, then the default of the first slug that has one. */
export function photoFor(image: string | null, ...slugs: string[]): Photo {
  if (image && image in photos) return photos[image as PhotoKey];
  const slug = slugs.find((s) => s in defaults);
  return photos[slug ? defaults[slug] : "lounge"];
}
