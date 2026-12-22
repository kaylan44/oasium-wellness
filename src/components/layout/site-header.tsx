import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/logo.png";
import { navigation } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader() {
  return (
    <header className="border-taupe/40 bg-ivory sticky top-0 z-20 border-b">
      <div className="shell flex h-18 items-center justify-between gap-8">
        <Link href="/" className="flex items-center gap-3 font-serif text-2xl">
          <Image src={logo} alt="" sizes="40px" className="size-10" />
          <span>
            Oasium <span className="italic">Wellness</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-sm lg:flex">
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
