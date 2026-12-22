import { expect, it } from "vitest";
import { isAuthorizedCron } from "@/lib/cron";
import { formatPrice } from "@/lib/format";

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
