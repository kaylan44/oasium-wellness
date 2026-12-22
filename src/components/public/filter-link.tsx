import Link from "next/link";

export function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      scroll={false}
      className={`rounded-soft flex min-h-11 items-center border px-4 text-sm transition-colors ${
        active ? "border-espresso bg-espresso text-cream" : "border-taupe hover:bg-sand"
      }`}
    >
      {children}
    </Link>
  );
}
