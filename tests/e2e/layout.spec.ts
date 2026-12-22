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
