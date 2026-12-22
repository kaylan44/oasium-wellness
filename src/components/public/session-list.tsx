import { connection } from "next/server";
import Link from "next/link";
import { getUpcomingSessions } from "@/features/sessions/queries";
import { formatDay, formatPrice, formatTime, plural } from "@/lib/format";

type Props = Parameters<typeof getUpcomingSessions>[0] & { empty: React.ReactNode };

export async function SessionList({ empty, ...options }: Props) {
  await connection();
  const sessions = await getUpcomingSessions(options);
  if (sessions.length === 0) return <div className="text-mushroom-dark">{empty}</div>;

  return (
    <ul className="border-taupe border-t">
      {sessions.map((session) => (
        <li
          key={session.id}
          className="border-taupe grid gap-x-6 gap-y-1 border-b py-5 md:grid-cols-[1.3fr_1.6fr_7rem_6.5rem] md:items-center"
        >
          <p>
            <time dateTime={session.starts_at}>
              {formatDay(session.starts_at)}
              <span className="text-mushroom-dark block text-sm tabular-nums">
                {formatTime(session.starts_at)} to {formatTime(session.ends_at)}
              </span>
            </time>
          </p>
          <p>
            <Link
              href={`/activities/${session.activity.slug}`}
              className="hover:text-clay-dark font-serif text-2xl transition-colors"
            >
              {session.activity.name}
            </Link>
            <span className="text-mushroom-dark block text-sm">with {session.staff.name}</span>
          </p>
          <p className="flex gap-4 text-sm tabular-nums md:flex-col md:items-end md:gap-0">
            <span>{formatPrice(session.price_cents)}</span>
            <span className="text-mushroom-dark">
              {session.remaining === 0 ? "Fully booked" : `${plural(session.remaining, "place")} left`}
            </span>
          </p>
          {session.remaining > 0 && (
            <Link
              href={`/book/class/${session.id}`}
              className="border-mushroom rounded-soft hover:bg-espresso hover:text-cream mt-3 flex min-h-11 items-center justify-center border px-5 text-sm transition-colors md:mt-0"
            >
              Book
              <span className="sr-only">
                {" "}
                {session.activity.name}, {formatDay(session.starts_at)} at {formatTime(session.starts_at)}
              </span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SessionListFallback({ rows }: { rows: number }) {
  return (
    <div role="status" className="border-taupe border-t">
      <span className="sr-only">Loading upcoming sessions</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="border-taupe h-24 border-b py-6">
          <div className="bg-sand h-5 w-1/3" />
        </div>
      ))}
    </div>
  );
}
