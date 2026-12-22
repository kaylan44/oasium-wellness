import Link from "next/link";
import { navigation, policies, site } from "@/lib/site";

function LinkList({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label}>
      <ul className="text-sm">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="hover:text-cream inline-block py-2 transition-colors">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="on-dark bg-espresso text-sand mt-auto">
      <div className="shell grid gap-10 py-16 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div className="sm:col-span-2 md:col-span-1">
          <p className="text-cream font-serif text-4xl">{site.tagline}</p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            Oasium Wellness is a fictional studio, created as a portfolio project. No real booking or payment
            is taken.
          </p>
        </div>
        <LinkList label="Footer" items={[...navigation, { href: "/admin", label: "Admin demo" }]} />
        <LinkList label="Policies" items={policies} />
      </div>
    </footer>
  );
}
