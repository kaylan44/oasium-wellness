import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { statusLabels, type BookingStatus, type RequestStatus } from "@/features/admin/schema";

export const linkClass = "text-clay-dark underline underline-offset-4 hover:text-cocoa";

export function PageHeader({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-4xl">{title}</h1>
        {note && <p className="text-mushroom-dark mt-2 max-w-prose text-sm leading-relaxed">{note}</p>}
      </div>
      {children}
    </div>
  );
}

/** Admin data is read on each request, so every page streams it in. */
export function Loader({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="text-mushroom-dark text-sm">Loading studio data…</p>}>
      {children}
    </Suspense>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${linkClass} mb-2 inline-block py-3 text-sm`}>
      {children}
    </Link>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-soft bg-espresso text-cream hover:bg-cocoa inline-flex min-h-11 items-center px-5 text-sm transition-colors"
    >
      {children}
    </Link>
  );
}

export function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="border-sand bg-cream rounded-soft border p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const tones: Record<BookingStatus | RequestStatus, string> = {
  confirmed: "bg-sand",
  completed: "border-taupe border",
  cancelled: "text-mushroom-dark border-taupe border border-dashed",
  no_show: "border-clay-dark text-clay-dark border",
  new: "bg-espresso text-cream",
  in_review: "bg-sand",
  proposal_sent: "bg-sand",
  accepted: "border-taupe border",
  rejected: "text-mushroom-dark border-taupe border border-dashed",
};

export function Status({ value }: { value: BookingStatus | RequestStatus }) {
  return (
    <span className={`rounded-soft inline-block px-2.5 py-1 text-xs whitespace-nowrap ${tones[value]}`}>
      {statusLabels[value]}
    </span>
  );
}

export function Inactive() {
  return (
    <span className="text-mushroom-dark border-taupe rounded-soft ml-2 inline-block border border-dashed px-2 py-0.5 text-xs">
      Inactive
    </span>
  );
}

export function Details({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-mushroom-dark">{item.label}</dt>
          <dd className="mt-1 leading-relaxed break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-mushroom-dark py-3 text-sm">{children}</p>;
}

export const tableClass = {
  table: "border-taupe/60 w-full border-t text-left text-sm",
  head: "text-mushroom-dark border-taupe/60 border-b [&_th]:py-3 [&_th]:pr-4 [&_th]:font-normal",
  row: "border-taupe/60 hover:bg-sand/40 border-b transition-colors [&>*]:py-3 [&>*]:pr-4 [&>*]:align-top",
};

const field = "border-mushroom bg-cream rounded-soft min-h-11 w-full border px-3 text-base md:text-sm";

export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="text-mushroom-dark mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

export function FilterSelect(props: {
  label: string;
  name: string;
  value?: string;
  /** Text of the choice that filters nothing. */
  any?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <FilterField label={props.label}>
      <select name={props.name} defaultValue={props.value ?? ""} className={field}>
        {props.any && <option value="">{props.any}</option>}
        {props.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FilterField>
  );
}

export function SearchField({ value, placeholder }: { value?: string; placeholder: string }) {
  return (
    <FilterField label="Search">
      <input
        type="search"
        name="search"
        defaultValue={value}
        placeholder={placeholder}
        maxLength={60}
        className={field}
      />
    </FilterField>
  );
}

export function Pagination(props: {
  page: number;
  count: number;
  size: number;
  href: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(props.count / props.size));
  if (pages === 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center gap-6 text-sm tabular-nums">
      {props.page > 1 && (
        <Link href={props.href(props.page - 1)} className={`${linkClass} min-w-11 py-3`}>
          Previous
        </Link>
      )}
      <span>
        Page {props.page} of {pages}
      </span>
      {props.page < pages && (
        <Link href={props.href(props.page + 1)} className={`${linkClass} min-w-11 py-3`}>
          Next
        </Link>
      )}
    </nav>
  );
}
