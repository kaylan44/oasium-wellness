"use client";

import { useEffect, useRef } from "react";

/** Page title that takes focus on arrival, so screen readers announce the outcome. */
export function FocusedHeading({ children, className = "" }: { children: string; className?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <h1 ref={heading} tabIndex={-1} className={`outline-none ${className}`}>
      {children}
    </h1>
  );
}
