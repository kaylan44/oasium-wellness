import { expect, it } from "vitest";
import { isAuthorizedCron } from "@/lib/cron";
import { formatDateRange, formatDay, formatPrice, formatTime, plural, studioDay } from "@/lib/format";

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
  expect(studioDay(new Date(instant), 9)).toBe("2027-01-01");
});

it("formats calendar dates without shifting them", () => {
  expect(formatDateRange("2027-01-09", "2027-01-11")).toMatch(/^9.11 January 2027$/);
  expect(plural(1, "day")).toBe("1 day");
  expect(plural(3, "day")).toBe("3 days");
});
