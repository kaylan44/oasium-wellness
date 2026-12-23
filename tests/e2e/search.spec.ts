import { expect, test } from "@playwright/test";

/** Studio calendar day, some days from now. */
const day = (offset: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore" }).format(Date.now() + offset * 86_400_000);
const search = (page: import("@playwright/test").Page) =>
  page.getByRole("search", { name: "Find a session" });

test("books an individual session from the homepage @mobile", async ({ page }) => {
  await page.goto("/");
  await search(page).getByLabel("Activity").selectOption({ label: "Relaxing Massage" });
  await search(page).getByLabel("Date").fill(day(3));
  await search(page).getByLabel("Time of day").selectOption("afternoon");
  await search(page).getByRole("button", { name: "Find a session" }).click();
  await expect(page).toHaveURL(new RegExp(`/book\\?activity=relaxing-massage&date=${day(3)}&time=afternoon`));
  await expect(page.getByRole("heading", { level: 2, name: /Relaxing Massage/ })).toBeVisible();
  await expect(search(page).getByLabel("Activity")).toHaveValue("relaxing-massage");

  const times = page.getByRole("link", { name: / at \d\d:\d\d$/ });
  await expect(times.first()).toBeVisible();
  for (const name of await times.allInnerTexts()) {
    const hour = Number(name.match(/(\d\d):\d\d$/)![1]);
    expect(hour).toBeGreaterThanOrEqual(12);
    expect(hour).toBeLessThan(17);
  }
  await times.first().click();
  await expect(page.getByRole("heading", { name: "Complete your booking" })).toBeVisible();
});

test("finds everything on a day, then recovers from an empty search", async ({ page }) => {
  await page.goto("/");
  await search(page).getByLabel("Date").fill(day(2));
  await search(page).getByRole("button", { name: "Find a session" }).click();
  await expect(page.getByRole("heading", { name: "Group classes" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Book / }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: / at \d\d:\d\d$/ }).last()).toBeVisible();

  // Yin yoga is only taught late in the day.
  await search(page).getByLabel("Activity").selectOption("yin-yoga");
  await search(page).getByLabel("Time of day").selectOption("morning");
  await search(page).getByRole("button", { name: "Find a session" }).click();
  await expect(page.getByText("Nothing is free for this choice.")).toBeVisible();
  await page.getByRole("link", { name: "Show the next available dates" }).click();
  await expect(page.getByRole("link", { name: /^Book Yin Yoga/ }).first()).toBeVisible();
  await expect(search(page).getByLabel("Time of day")).toHaveValue("");
});

test("books a class from the calendar", async ({ page }) => {
  await page.goto("/book");
  const days = page.getByRole("region", { name: /day \d+ \w+$/ });
  await expect(days).toHaveCount(7);
  await page.getByRole("link", { name: "Next 7 days" }).click();
  await expect(page).toHaveURL(new RegExp(`from=${day(7)}`));
  await expect(page.getByRole("link", { name: "Previous 7 days" })).toBeVisible();
  const card = page.getByRole("link", { name: /^Book Hatha Yoga, / }).first();
  const label = (await card.getAttribute("aria-label"))!;
  await card.click();
  const summary = page.getByRole("region", { name: "Your booking" });
  await expect(summary).toContainText("Hatha Yoga");
  await expect(summary).toContainText(label.match(/, (.+) at /)![1]);

  await page.goto("/book");
  await page.getByRole("link", { name: "List", exact: true }).click();
  await expect(page).toHaveURL(/view=list/);
  await expect(days).toHaveCount(0);
});

test("picks a day of the calendar on a phone @mobile", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The day strip only exists on small screens");
  await page.goto("/book?activity=hatha-yoga");
  const strip = page.getByRole("navigation", { name: "Day" });
  const target = strip.getByRole("link", { name: /, 1 class$/ }).last();
  const name = (await target.getAttribute("aria-label"))!.split(",")[0];
  await target.click();
  await expect(strip.locator('[aria-current="date"]:visible')).toHaveAccessibleName(new RegExp(`^${name}`));
  await expect(page.getByRole("region", { name: /day \d+ \w+$/ })).toHaveCount(1);
  await expect(page.getByRole("region", { name })).toContainText("Hatha Yoga");
});
