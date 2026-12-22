"use client";

import { useState } from "react";
import { weekdays } from "@/lib/format";
import { useFieldError } from "@/components/ui/form";

type Day = { weekday: number; start: string; end: string };

const time =
  "border-mushroom bg-cream rounded-soft min-h-11 w-32 min-w-0 border px-2 text-base disabled:opacity-40 md:text-sm";

/** One line per weekday: a checkbox, then from and to. Read back by `readWeek`. */
export function WeekHours({ days, legend, off }: { days: Day[]; legend: string; off: string }) {
  const [open, setOpen] = useState(() => new Set(days.map((day) => day.weekday)));
  const error = useFieldError("hours");
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm">{legend}</legend>
      {weekdays.map(({ value, name }) => {
        const day = days.find((item) => item.weekday === value);
        const checked = open.has(value);
        return (
          <div
            key={value}
            className="border-sand grid items-center gap-x-3 border-t py-1.5 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]"
          >
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name={`open-${value}`}
                checked={checked}
                onChange={() => {
                  const next = new Set(open);
                  if (checked) next.delete(value);
                  else next.add(value);
                  setOpen(next);
                }}
                className="accent-espresso size-5"
              />
              {name}
            </label>
            {checked ? (
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  name={`start-${value}`}
                  aria-label={`${name}, from`}
                  aria-invalid={error ? true : undefined}
                  defaultValue={day?.start.slice(0, 5) ?? "09:00"}
                  className={time}
                />
                to
                <input
                  type="time"
                  name={`end-${value}`}
                  aria-label={`${name}, to`}
                  aria-invalid={error ? true : undefined}
                  defaultValue={day?.end.slice(0, 5) ?? "17:00"}
                  className={time}
                />
              </div>
            ) : (
              <span className="text-mushroom-dark max-sm:hidden">{off}</span>
            )}
          </div>
        );
      })}
      {error && <p className="text-clay-dark mt-2 text-sm">{error}</p>}
    </fieldset>
  );
}
