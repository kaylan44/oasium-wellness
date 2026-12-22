import Link from "next/link";
import type { Activity } from "@/features/catalogue/queries";
import { formatPrice } from "@/lib/format";
import { photoFor } from "@/lib/photos";
import { PhotoFrame } from "./photo-frame";

export function ActivityGrid({ activities }: { activities: Activity[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {activities.map((activity) => (
        <li key={activity.slug}>
          <Link href={`/activities/${activity.slug}`} className="group block">
            <PhotoFrame
              photo={photoFor(activity.image, activity.slug, activity.category.slug)}
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 92vw"
              className="aspect-[4/3]"
              zoom
            />
            <h2 className="mt-5 text-3xl">{activity.name}</h2>
            <p className="text-mushroom-dark mt-2 leading-relaxed">{activity.summary}</p>
            <p className="mt-3 text-sm tabular-nums">
              {activity.duration_minutes} min, {formatPrice(activity.price_cents)},{" "}
              {activity.format === "group" ? "group class" : "individual session"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
