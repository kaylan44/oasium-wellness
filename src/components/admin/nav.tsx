"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/activities", label: "Activities" },
  { href: "/admin/staff", label: "Staff" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/retreats", label: "Retreats" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav() {
  return <NavLinks path={usePathname()} />;
}

/** Also shown alone while the address is not known yet. */
export function NavLinks({ path = "" }: { path?: string }) {
  return (
    <nav aria-label="Admin">
      <ul className="grid grid-cols-4 gap-1 text-xs sm:text-sm lg:grid-cols-1">
        {items.map((item) => {
          const active = item.href === "/admin" ? path === item.href : path.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-soft flex min-h-11 items-center justify-center px-2 transition-colors lg:justify-start lg:px-4 ${
                  active ? "bg-espresso text-cream" : "hover:bg-sand"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
