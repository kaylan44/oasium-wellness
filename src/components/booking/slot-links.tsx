import Link from "next/link";
import { formatShortDate, formatTime } from "@/lib/format";

type Props = { activity: string; staff?: string; date: string; slots: string[] };

export function SlotLinks({ activity, staff, date, slots }: Props) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-2">
      {slots.map((slot) => {
        const search = new URLSearchParams({ at: slot });
        if (staff) search.set("staff", staff);
        return (
          <li key={slot}>
            <Link
              href={`/book/session/${activity}/checkout?${search}`}
              prefetch={false}
              className="border-taupe rounded-soft hover:bg-espresso hover:text-cream flex min-h-11 items-center justify-center border text-sm tabular-nums transition-colors"
            >
              <span className="sr-only">{formatShortDate(date)} at </span>
              {formatTime(slot)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
