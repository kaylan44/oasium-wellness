import { expect, test, type Page } from "@playwright/test";

/** Role queries skip the previous pages that Next.js keeps hidden in the document. */
const summary = (page: Page) => page.getByRole("region", { name: "Your booking" });
const uniqueEmail = () => `e2e-${crypto.randomUUID()}@example.com`;

async function fillDetails(page: Page, email: string) {
  await page.getByRole("textbox", { name: "Name" }).fill("Test Guest");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.getByRole("heading", { name: "Simulated payment" })).toBeFocused();
}

/** Opens a class with several places left, so parallel tests cannot fill it. */
async function openClass(page: Page, activity: string) {
  await page.goto(`/book?activity=${activity}&view=list`);
  await page
    .getByRole("listitem")
    .filter({ hasText: /(?:[4-9]|1\d) places left/ })
    .getByRole("link", { name: /^Book / })
    .first()
    .click();
  await expect(page.getByRole("heading", { name: "Complete your booking" })).toBeVisible();
}

test("books a class, and refuses the same email twice @mobile", async ({ page }) => {
  const email = uniqueEmail();
  await openClass(page, "guided-meditation");
  const checkout = page.url();
  await fillDetails(page, email);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "Your place is confirmed" })).toBeFocused();
  await expect(page.getByText(/^OC-[A-Z2-9]{8}$/)).toBeVisible();
  await expect(summary(page)).toContainText("Guided Meditation");
  expect(await page.content()).not.toContain(email);

  // Coming back to the same class starts a new, empty form.
  await page.goBack();
  await page.locator(`a[href="${new URL(checkout).pathname}"]:visible`).click();
  await expect(page.getByRole("heading", { name: "Your details" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue("");
  await fillDetails(page, email.toUpperCase());
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByText("already has a place in this class")).toBeVisible();
});

test("explains invalid details", async ({ page }) => {
  await openClass(page, "yin-yoga");
  await page.getByRole("textbox", { name: "Email" }).fill("not-an-email");
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await expect(page.getByText("Enter at least 2 characters.")).toBeVisible();
  await expect(page.getByText("Enter an address like name@example.com.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused();
});

test("books a chosen therapist, then the time is gone @mobile", async ({ page }) => {
  await page.goto("/book/session/deep-tissue-massage");
  await page.getByRole("link", { name: "Ketut Ardana" }).click();
  await expect(page).toHaveURL(/staff=ketut-ardana/);
  await page.getByRole("link", { name: "Next 7 days" }).click();
  await expect(page).toHaveURL(/from=/);
  await page
    .getByRole("link", { name: / at \d\d:\d\d$/ })
    .last()
    .click();
  await expect(page.getByRole("heading", { name: "Complete your booking" })).toBeVisible();
  const checkout = page.url();
  await fillDetails(page, uniqueEmail());
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "Your place is confirmed" })).toBeVisible();
  await expect(page.getByText(/^OS-[A-Z2-9]{8}$/)).toBeVisible();
  await expect(summary(page)).toContainText("Ketut Ardana");

  await page.goto(checkout);
  await expect(page.getByRole("heading", { name: "This time is no longer free" })).toBeVisible();
});

test("handles a time taken by someone else during checkout", async ({ browser }) => {
  const [first, second] = await Promise.all([browser.newPage(), browser.newPage()]);
  await first.goto("/book/session/private-yoga?staff=ayu-paramita");
  await first.getByRole("link", { name: "Next 7 days" }).click();
  await expect(first).toHaveURL(/from=/);
  await first
    .getByRole("link", { name: / at \d\d:\d\d$/ })
    .first()
    .click();
  await expect(first.getByRole("heading", { name: "Complete your booking" })).toBeVisible();
  await second.goto(first.url());
  await fillDetails(first, uniqueEmail());
  await fillDetails(second, uniqueEmail());
  await first.getByRole("button", { name: "Confirm booking" }).click();
  await expect(first.getByRole("heading", { name: "Your place is confirmed" })).toBeVisible();
  await second.getByRole("button", { name: "Confirm booking" }).click();
  await expect(second.getByText("This time has just been taken")).toBeVisible();
  await second.getByRole("link", { name: "See other times" }).click();
  await expect(second.getByRole("heading", { name: "Private Yoga Session" })).toBeVisible();
});

test("automatic assignment names the person on the confirmation", async ({ page }) => {
  await page.goto("/book/session/relaxing-massage");
  await page
    .getByRole("link", { name: / at \d\d:\d\d$/ })
    .last()
    .click();
  await expect(page.getByText("Assigned by the studio when you confirm")).toBeVisible();
  await fillDetails(page, uniqueEmail());
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "Your place is confirmed" })).toBeVisible();
  await expect(summary(page)).toContainText(/Ketut Ardana|Sari Wulandari/);
});

test("handles unknown addresses", async ({ page }) => {
  for (const [path, heading] of [
    ["/booking/not-a-booking", "This booking no longer exists"],
    ["/book/class/00000000-0000-4000-8000-000000000000", "This class can no longer be booked"],
    ["/book/session/relaxing-massage/checkout?at=nonsense", "This time is no longer free"],
    ["/book/session/hatha-yoga", "This page does not exist"],
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});
