import { expect, test } from "@playwright/test";

for (const width of [390, 768, 1024, 1280, 1440]) {
  test(`keeps the calendar inside its columns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/book");
    await expect(page.getByRole("link", { name: /^Book / }).first()).toBeVisible();
    const overflow = await page.evaluate(() => {
      const outside = [...document.querySelectorAll("section[aria-label] li")].filter((card) => {
        const column = card.closest("section")!.getBoundingClientRect();
        const box = card.getBoundingClientRect();
        return box.width > 0 && (box.right > column.right || card.scrollWidth > card.clientWidth);
      });
      return { cards: outside.length, page: document.documentElement.scrollWidth - window.innerWidth };
    });
    expect(overflow.cards).toBe(0);
    expect(overflow.page).toBeLessThanOrEqual(0);
  });
}

for (const width of [390, 1024, 1440]) {
  test(`fits every admin page in ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const paths = [
      "",
      "/bookings",
      "/bookings/new",
      "/calendar",
      "/calendar?view=day",
      "/calendar?view=month",
    ];
    paths.push(
      "/activities",
      "/activities/new",
      "/staff",
      "/staff/new",
      "/customers",
      "/retreats",
      "/retreats/new",
    );
    paths.push("/settings");
    for (const path of paths) {
      await page.goto(`/admin${path}`);
      await expect(page.getByText("Loading studio data…")).toHaveCount(0);
      const size = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(size[0], path).toBeLessThanOrEqual(size[1]);
    }
  });
}
