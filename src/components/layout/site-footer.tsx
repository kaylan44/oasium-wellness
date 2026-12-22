import Link from "next/link";
import { navigation, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-espresso text-sand mt-auto">
      <div className="shell grid gap-10 py-16 md:grid-cols-[2fr_1fr]">
        <div>
          <p className="text-cream font-serif text-4xl">{site.tagline}</p>
          <p className="mt-6 max-w-md text-sm leading-relaxed">
            Oasium Wellness is a fictional studio, created as a portfolio project. No real booking or payment
            is taken.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="text-sm">
            {[...navigation, { href: "/admin", label: "Admin demo" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-cream inline-block py-2 transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
