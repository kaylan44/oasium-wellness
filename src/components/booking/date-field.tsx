"use client";

import type { ComponentProps } from "react";
import { HORIZON_DAYS } from "@/features/search/params";
import { addDays, studioDay } from "@/lib/format";

/** Limits the calendar to bookable days. Set on use, as pages are prerendered on another day. */
export function DateField(props: ComponentProps<"input">) {
  return (
    <input
      {...props}
      type="date"
      onFocus={(event) => {
        const today = studioDay(new Date());
        event.currentTarget.min = today;
        event.currentTarget.max = addDays(today, HORIZON_DAYS);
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
