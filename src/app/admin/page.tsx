import { connection } from "next/server";
import { Suspense } from "react";
import { getOverview } from "@/features/overview/queries";
import { formatPrice } from "@/lib/format";
import { MissingConfigError } from "@/lib/supabase/server";

async function loadOverview() {
  try {
    return { ok: true as const, data: await getOverview() };
  } catch (error) {
    console.error(error);
    return { ok: false as const, missingConfig: error instanceof MissingConfigError };
  }
}

async function Overview() {
  await connection();
  const result = await loadOverview();

  if (!result.ok) {
    return (
      <div role="alert" className="border-clay bg-cream rounded-soft max-w-xl border p-6">
        <h2 className="text-2xl">The database is not available</h2>
        <p className="text-mushroom-dark mt-2 text-sm leading-relaxed">
          {result.missingConfig
            ? "The Supabase keys are not set yet. Follow the setup steps in the README, then restart the server."
            : "The studio data could not be loaded. Please try again in a moment."}
        </p>
      </div>
    );
  }

  const { data } = result;
  const figures = [
    { label: "Bookings today", value: data.bookings_today },
    { label: "Upcoming bookings", value: data.bookings_upcoming },
    { label: "Class occupancy, next 7 days", value: `${data.occupancy_percent}%` },
    { label: "Simulated revenue, last 30 days", value: formatPrice(data.revenue_30_days_cents) },
    { label: "New retreat requests", value: data.new_retreat_requests },
  ];
  return (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {figures.map((figure) => (
        <div key={figure.label} className="border-sand bg-cream rounded-soft border p-6">
          <dt className="text-mushroom-dark text-sm">{figure.label}</dt>
          <dd className="mt-3 text-3xl tabular-nums">{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function AdminPage() {
  return (
    <>
      <h1 className="mb-8 text-4xl">Overview</h1>
      <Suspense fallback={<p className="text-mushroom-dark text-sm">Loading studio data…</p>}>
        <Overview />
      </Suspense>
    </>
  );
}
