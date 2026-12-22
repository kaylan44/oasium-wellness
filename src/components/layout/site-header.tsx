import Link from "next/link";
import { navigation } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <header className="border-taupe/40 bg-ivory sticky top-0 z-20 border-b">
      <div className="shell flex h-18 items-center justify-between gap-8">
        <Link href="/" className="font-serif text-2xl">
          Oasium <span className="italic">Wellness</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 text-sm md:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-clay-dark py-3 transition-colors">
              {item.label}
            </Link>
          ))}
          <Link
            href="/admin"
            className="border-mushroom rounded-soft hover:bg-sand flex min-h-10 items-center border px-4 transition-colors"
          >
            Admin demo
          </Link>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
