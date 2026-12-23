import { formatDay, formatPrice, formatTime } from "@/lib/format";

type Props = {
  activity: string;
  staff: string;
  startsAt: string;
  endsAt: string;
  priceCents: number;
  children?: React.ReactNode;
};

export function BookingSummary({ activity, staff, startsAt, endsAt, priceCents, children }: Props) {
  return (
    <section aria-label="Your booking" className="bg-sage h-fit p-7 md:p-9">
      <h2 className="text-4xl">{activity}</h2>
      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-cocoa text-sm">When</dt>
          <dd className="mt-0.5">
            {formatDay(startsAt)}
            <span className="block tabular-nums">
              {formatTime(startsAt)} to {formatTime(endsAt)}, Singapore time
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-cocoa text-sm">With</dt>
          <dd className="mt-0.5">{staff}</dd>
        </div>
        <div className="border-mushroom/50 flex items-baseline justify-between border-t pt-4">
          <dt>Total</dt>
          <dd className="font-serif text-3xl">{formatPrice(priceCents)}</dd>
        </div>
      </dl>
      {children}
    </section>
  );
}
