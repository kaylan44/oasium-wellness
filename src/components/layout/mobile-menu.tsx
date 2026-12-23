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
        aria-label={open ? "Close" : "Menu"}
        className="-mr-2.5 flex size-11 items-center justify-center"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6 fill-none stroke-current stroke-[1.5]"
          strokeLinecap="round"
        >
          <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
      </button>
      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="on-dark bg-forest text-cream shadow-soft absolute inset-x-0 top-full px-5 py-4"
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
          <li className="border-sage/40 mt-3 border-t pt-3">
            <Link href="/admin" className="text-sage block py-3 text-sm">
              Admin
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
