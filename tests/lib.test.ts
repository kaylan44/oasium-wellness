import { expect, it } from "vitest";
import { guestSchema } from "@/features/bookings/schema";
import { calendarWindow, parseSearch, searchHref, startsDuring } from "@/features/search/params";
import { isAuthorizedCron } from "@/lib/cron";
import {
  addDays,
  formatDateRange,
  formatDay,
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

it("formats euro cents", () => {
  expect(formatPrice(1800)).toBe("€18");
  expect(formatPrice(123456)).toBe("€1,234.56");
});

it("shows instants in studio time, across midnight", () => {
  const instant = "2026-12-22T23:30:00Z"; // 07:30 the next day in Bali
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
  const morning = "2026-12-22T23:30:00Z"; // 07:30 in Bali
  const noon = "2026-12-23T04:00:00Z"; // 12:00 in Bali
  expect(startsDuring(morning, "morning")).toBe(true);
  expect(startsDuring(morning, "evening")).toBe(false);
  expect(startsDuring(noon, "morning")).toBe(false);
  expect(startsDuring(noon, "afternoon")).toBe(true);
  expect(startsDuring(noon)).toBe(true);
});

it("keeps the calendar in stable seven-day windows from today", () => {
  const today = "2026-12-23";
  expect(calendarWindow({}, today)).toMatchObject({ previous: null, next: "2026-12-30" });
  expect(calendarWindow({ date: "2026-12-29" }, today).days[0]).toBe("2026-12-23");
  expect(calendarWindow({ date: "2026-12-30" }, today)).toMatchObject({ previous: "2026-12-23" });
  expect(calendarWindow({ date: "2030-01-01" }, today).next).toBeNull();
});
