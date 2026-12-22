"use client";

import { useState } from "react";
import { secondaryButton } from "@/components/ui/button-styles";
import { useFieldError } from "@/components/ui/form";

type Day = { title: string; description: string };
const input =
  "border-mushroom bg-cream rounded-soft mt-1.5 block min-h-11 w-full border px-3 py-2 text-base md:text-sm";

/** The days of a retreat. Their number is its length. */
export function ProgramEditor({ days }: { days: Day[] }) {
  const [rows, setRows] = useState(() =>
    (days.length ? days : [{ title: "", description: "" }]).map((day, id) => ({ id, ...day })),
  );
  const error = useFieldError("program");
  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm">Programme, one entry per day</legend>
      <ol>
        {rows.map((row, index) => (
          <li
            key={row.id}
            className="border-sand mt-3 grid gap-3 border-t pt-3 md:grid-cols-[1fr_2fr_auto] md:items-start"
          >
            <label className="text-sm">
              Day {index + 1}, title
              <input
                name="day-title"
                defaultValue={row.title}
                maxLength={80}
                aria-invalid={error ? true : undefined}
                className={input}
              />
            </label>
            <label className="text-sm">
              Day {index + 1}, description
              <textarea
                rows={2}
                name="day-description"
                defaultValue={row.description}
                maxLength={400}
                className={input}
              />
            </label>
            <button
              type="button"
              disabled={rows.length === 1}
              onClick={() => setRows(rows.filter((item) => item.id !== row.id))}
              aria-label={`Remove day ${index + 1}`}
              className={`${secondaryButton} justify-self-start md:mt-6.5`}
            >
              Remove
            </button>
          </li>
        ))}
      </ol>
      {error && (
        <p className="text-clay-dark mt-2 text-sm">
          Give every day a title and a description, up to 30 days.
        </p>
      )}
      <button
        type="button"
        disabled={rows.length >= 30}
        onClick={() =>
          setRows([...rows, { id: Math.max(...rows.map((row) => row.id)) + 1, title: "", description: "" }])
        }
        className={`${secondaryButton} mt-4`}
      >
        Add a day
      </button>
    </fieldset>
  );
}
