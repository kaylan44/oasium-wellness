import ayu from "@/assets/team/ayu-paramita.jpg";
import claire from "@/assets/team/claire-delmas.jpg";
import elena from "@/assets/team/elena-marchetti.jpg";
import ketut from "@/assets/team/ketut-ardana.jpg";
import noah from "@/assets/team/noah-lindqvist.jpg";
import sari from "@/assets/team/sari-wulandari.jpg";
import { Monogram } from "./monogram";
import { PhotoFrame } from "./photo-frame";

const portraits = new Map([
  ["ayu-paramita", ayu],
  ["claire-delmas", claire],
  ["elena-marchetti", elena],
  ["ketut-ardana", ketut],
  ["noah-lindqvist", noah],
  ["sari-wulandari", sari],
]);

type Props = {
  person: { slug: string; name: string };
  sizes: string;
  className?: string;
  preload?: boolean;
  zoom?: boolean;
};

/** A team member's photo, or their initials when they were added from the admin. */
export function Portrait({ person, className, ...image }: Props) {
  const src = portraits.get(person.slug);
  if (!src) return <Monogram name={person.name} className={className} />;
  return (
    <PhotoFrame
      photo={{ src, alt: `Portrait of ${person.name}` }}
      className={className}
      position="object-top"
      {...image}
    />
  );
}
