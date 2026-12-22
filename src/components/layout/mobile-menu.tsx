"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/lib/site";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="-mr-3 min-h-11 px-3 text-sm"
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="border-taupe/50 bg-ivory shadow-soft absolute inset-x-0 top-full border-y px-5 py-4"
      >
        <ul>
          {[...navigation, { href: "/book", label: "Book a session" }].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block py-3 font-serif text-3xl"
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="border-taupe/50 mt-3 border-t pt-3">
            <Link href="/admin" className="text-clay-dark block py-3 text-sm">
              Open the admin demo
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
