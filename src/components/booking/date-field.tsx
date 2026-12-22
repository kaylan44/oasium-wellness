"use client";

import type { ComponentProps } from "react";
import { addDays, studioDay } from "@/lib/format";

/** Limits the calendar to bookable days. Set on use, as pages are prerendered on another day. */
export function DateField({ horizonDays, ...props }: ComponentProps<"input"> & { horizonDays: number }) {
  return (
    <input
      {...props}
      type="date"
      onFocus={(event) => {
        const today = studioDay(new Date());
        event.currentTarget.min = today;
        event.currentTarget.max = addDays(today, horizonDays);
      }}
      onClick={(event) => {
        // Opens the calendar from anywhere in the field, not only its icon.
        try {
          event.currentTarget.showPicker();
        } catch {
          // Not supported or not allowed: typing still works.
        }
      }}
    />
  );
}
