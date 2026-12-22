import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, NavLinks } from "@/components/admin/nav";

export const metadata: Metadata = {
  title: { default: "Admin demo", template: "%s | Oasium admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#content" className="bg-espresso text-cream sr-only z-30 p-4 focus:not-sr-only focus:absolute">
        Skip to content
      </a>
      <p className="bg-cocoa text-cream px-5 py-2.5 text-center text-sm">
        Shared demo: everyone can edit this data, and it is reset every night at 02:00 Bali time.
      </p>
      <header className="border-taupe/50 bg-cream border-b">
        <div className="flex min-h-16 items-center justify-between gap-4 px-5 lg:px-8">
          <p className="font-serif text-2xl">Oasium admin</p>
          <Link href="/" className="text-clay-dark py-3 text-sm underline underline-offset-4">
            Back to the website
          </Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[96rem] lg:grid lg:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="border-taupe/50 border-b p-3 lg:border-r lg:border-b-0 lg:p-4">
          <div className="lg:sticky lg:top-4">
            <Suspense fallback={<NavLinks />}>
              <AdminNav />
            </Suspense>
          </div>
        </div>
        <main id="content" className="min-w-0 px-5 py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </>
  );
}
