import { photos } from "@/lib/photos";

export const imageOptions = [
  { value: "", label: "Automatic" },
  ...Object.entries(photos).map(([value, photo]) => ({ value, label: photo.alt })),
];
