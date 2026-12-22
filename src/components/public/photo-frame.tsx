import Image from "next/image";
import type { Photo } from "@/lib/photos";

type Props = {
  photo: Photo;
  sizes: string;
  className?: string;
  preload?: boolean;
  zoom?: boolean;
  position?: string;
};

/** Fills a box whose size or ratio comes from className. */
export function PhotoFrame({ photo, sizes, className = "", preload, zoom, position = "" }: Props) {
  return (
    <div className={`bg-sand relative overflow-hidden ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        preload={preload}
        placeholder="blur"
        className={`object-cover ${position} ${zoom ? "transition-transform duration-700 group-hover:scale-[1.03]" : ""}`}
      />
    </div>
  );
}
