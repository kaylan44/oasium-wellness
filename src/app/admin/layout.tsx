import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Admin demo", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <p className="bg-cocoa text-cream px-5 py-2.5 text-center text-sm">
        Shared demo: everyone can edit this data, and it is reset every night.
      </p>
      <header className="border-taupe/50 bg-cream border-b">
        <div className="shell flex min-h-16 items-center justify-between gap-4">
          <p className="font-serif text-2xl">Oasium admin</p>
          <Link href="/" className="text-clay-dark py-3 text-sm underline underline-offset-4">
            Back to the website
          </Link>
        </div>
      </header>
      <main className="shell py-10">{children}</main>
    </>
  );
}
