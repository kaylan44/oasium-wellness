import Form from "next/form";
import type { Activity } from "@/features/catalogue/queries";
import { timesOfDay, type BookingSearch } from "@/features/search/params";
import { DateField } from "./date-field";

type Props = { activities: Activity[]; horizonDays: number; search?: BookingSearch; className?: string };

const cell = "border-taupe/60 border-b px-5 pt-3 pb-2 md:border-r md:border-b-0";
const control = "text-espresso -mx-1 block min-h-10 w-full cursor-pointer bg-transparent px-1 text-base";

export function SearchBar({ activities, horizonDays, search = {}, className = "" }: Props) {
  const groups = [
    { label: "Group classes", items: activities.filter((item) => item.format === "group") },
    { label: "Individual sessions", items: activities.filter((item) => item.format === "individual") },
  ];
  return (
    <Form
      action="/book"
      role="search"
      aria-label="Find a session"
      className={`on-light bg-cream text-espresso shadow-soft rounded-soft grid md:grid-cols-[1.35fr_1fr_1.25fr_auto] ${className}`}
    >
      {search.view && <input type="hidden" name="view" value={search.view} />}
      <div className={cell}>
        <label htmlFor="search-activity" className="text-mushroom-dark block text-sm">
          Activity
        </label>
        <select id="search-activity" name="activity" defaultValue={search.activity ?? ""} className={control}>
          <option value="">Any activity</option>
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.items.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <div className={cell}>
        <label htmlFor="search-date" className="text-mushroom-dark block text-sm">
          Date
        </label>
        <DateField
          horizonDays={horizonDays}
          id="search-date"
          name="date"
          defaultValue={search.date}
          className={control}
        />
      </div>
      <div className={cell}>
        <label htmlFor="search-time" className="text-mushroom-dark block text-sm">
          Time of day
        </label>
        <select id="search-time" name="time" defaultValue={search.time ?? ""} className={control}>
          <option value="">Any time</option>
          {timesOfDay.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div className="p-2.5">
        <button
          type="submit"
          className="rounded-soft bg-terracotta text-cream hover:bg-terracotta-dark h-full min-h-13 w-full px-8 text-sm transition-colors"
        >
          Find a session
        </button>
      </div>
    </Form>
  );
}
