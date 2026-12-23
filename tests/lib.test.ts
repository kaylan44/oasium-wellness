import { expect, it } from "vitest";
import { guestSchema } from "@/features/bookings/schema";
import { calendarWindow, parseSearch, searchHref, startsDuring } from "@/features/search/params";
import { calendarHref, calendarRange, parseCalendar } from "@/features/admin/calendar";
import { dollars, wordList } from "@/lib/forms";
import { isAuthorizedCron } from "@/lib/cron";
import {
  addDays,
  formatDateRange,
  formatDay,
  formatOpeningHours,
  formatPrice,
  formatTime,
  isDate,
  plural,
  studioDay,
} from "@/lib/format";

it("only lets the scheduled job reset the demo", () => {
  expect(isAuthorizedCron("Bearer s3cret", "s3cret")).toBe(true);
  expect(isAuthorizedCron("Bearer wrong", "s3cret")).toBe(false);
  expect(isAuthorizedCron(null, "s3cret")).toBe(false);
  expect(isAuthorizedCron("Bearer undefined", undefined)).toBe(false);
});

it("formats dollar cents", () => {
  expect(formatPrice(1800)).toBe("$18");
  expect(formatPrice(123456)).toBe("$1,234.56");
});

it("shows instants in studio time, across midnight", () => {
  const instant = "2026-12-22T23:30:00Z"; // 07:30 the next day in Singapore
  expect(formatDay(instant)).toMatch(/^Wednesday,? 23 December$/);
  expect(formatTime(instant)).toBe("07:30");
  expect(studioDay(new Date(instant))).toBe("2026-12-23");
  expect(addDays("2026-12-23", 9)).toBe("2027-01-01");
});

it("formats calendar dates without shifting them", () => {
  expect(formatDateRange("2027-01-09", "2027-01-11")).toMatch(/^9.11 January 2027$/);
  expect(plural(1, "day")).toBe("1 day");
  expect(plural(3, "day")).toBe("3 days");
});

it("only accepts real calendar dates from the address bar", () => {
  expect(isDate("2027-02-28")).toBe(true);
  for (const value of ["2027-02-30", "2027-13-01", "tomorrow", "", undefined, ["2027-01-01"]]) {
    expect(isDate(value)).toBe(false);
  }
});

it("normalises guests and rejects invalid ones", () => {
  expect(guestSchema.parse({ name: "  Ana  ", email: " Ana@Example.COM " })).toEqual({
    name: "Ana",
    email: "ana@example.com",
  });
  expect(guestSchema.safeParse({ name: "A", email: "ana@example.com" }).success).toBe(false);
  expect(guestSchema.safeParse({ name: "Ana", email: "ana@" }).success).toBe(false);
});

it("reads a booking search and ignores what it cannot use", () => {
  const today = "2026-12-23";
  const search = { activity: "yin-yoga", date: "2026-12-24", time: "evening" } as const;
  expect(parseSearch(search, today)).toEqual(search);
  expect(searchHref(search)).toBe("/book?activity=yin-yoga&date=2026-12-24&time=evening");
  expect(parseSearch({ activity: "", date: "2026-12-22", time: "night" }, today)).toEqual({});
  expect(searchHref({})).toBe("/book");
});

it("matches parts of the day in studio time", () => {
  const morning = "2026-12-22T23:30:00Z"; // 07:30 in Singapore
  const noon = "2026-12-23T04:00:00Z"; // 12:00 in Singapore
  expect(startsDuring(morning, "morning")).toBe(true);
  expect(startsDuring(morning, "evening")).toBe(false);
  expect(startsDuring(noon, "morning")).toBe(false);
  expect(startsDuring(noon, "afternoon")).toBe(true);
  expect(startsDuring(noon)).toBe(true);
});

it("keeps the calendar in stable seven-day windows from today", () => {
  const today = "2026-12-23";
  expect(calendarWindow({}, today, 60)).toMatchObject({ previous: null, next: "2026-12-30" });
  expect(calendarWindow({ date: "2026-12-29" }, today, 60).days[0]).toBe("2026-12-23");
  expect(calendarWindow({ date: "2026-12-30" }, today, 60)).toMatchObject({ previous: "2026-12-23" });
  expect(calendarWindow({ date: "2030-01-01" }, today, 60).next).toBeNull();
});

it("shows whole weeks in the admin calendar", () => {
  const week = calendarRange({ view: "week", date: "2026-12-27" }); // A Sunday.
  expect([week.days[0], week.days.at(-1), week.next]).toEqual(["2026-12-21", "2026-12-27", "2027-01-03"]);
  const month = calendarRange({ view: "month", date: "2027-01-31" });
  expect([month.days[0], month.days.at(-1)]).toEqual(["2026-12-28", "2027-01-31"]);
  expect([month.previous, month.next]).toEqual(["2026-12-01", "2027-02-01"]);
  const parsed = parseCalendar({ view: "year", date: "x", staff: "'; drop", kind: "toString" }, "2026-12-22");
  expect(calendarHref(parsed)).toBe("/admin/calendar?view=week&date=2026-12-22");
});

it("reads amounts and lists as people type them", () => {
  expect(dollars.parse("18,50")).toBe(1850);
  expect(dollars.parse(" 19.99 ")).toBe(1999);
  for (const value of ["-1", "1e3", "", "10001", "1.234"])
    expect(dollars.safeParse(value).success).toBe(false);
  expect(wordList.parse(" Yin, ,Hatha, Yin")).toEqual(["Yin", "Hatha"]);
});

it("groups days with the same opening hours", () => {
  const day = (weekday: number, opens = "07:00:00") => ({ weekday, opens, closes: "20:00:00" });
  expect(formatOpeningHours([day(1), day(2), day(4), day(0, "08:00:00")])).toEqual([
    "Monday to Tuesday, 07:00 to 20:00",
    "Thursday, 07:00 to 20:00",
    "Sunday, 08:00 to 20:00",
  ]);
});
