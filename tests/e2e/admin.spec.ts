import { expect, test, type Page } from "@playwright/test";

const day = (offset: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore" }).format(Date.now() + offset * 86_400_000);
/** The next given weekday (0 is Sunday), at least `from` days ahead. */
const weekday = (wanted: number, from: number) => {
  let offset = from;
  while (new Date(day(offset)).getUTCDay() !== wanted) offset += 1;
  return day(offset);
};
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 1, name });
const saved = (page: Page, text: string) =>
  expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();

test("opens in one click, and every section loads", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("link", { name: "Admin" }).first().click();
  await expect(heading(page, "Overview")).toBeVisible();
  await expect(page.getByText("Revenue by activity")).toBeAttached();
  for (const name of ["Bookings", "Calendar", "Activities", "Staff", "Customers", "Retreats", "Settings"]) {
    await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name }).click();
    await expect(heading(page, name)).toBeVisible();
    await expect(page.getByRole("main").getByText("Loading studio data…")).toHaveCount(0);
  }
  for (const [link, count] of [
    ["Day", 6],
    ["Week", 7],
  ] as const) {
    await page.goto("/admin/calendar");
    await page.getByRole("navigation", { name: "View" }).getByRole("link", { name: link }).click();
    await expect(page.getByRole("main").getByRole("region")).toHaveCount(count);
  }
  await page.getByRole("navigation", { name: "View" }).getByRole("link", { name: "Month" }).click();
  await expect(page).toHaveURL(/view=month/);
  expect(errors).toEqual([]);
});

test("masks a guest, never finds them by email, then cancels the booking @mobile", async ({ page }) => {
  const email = `zelda-${crypto.randomUUID()}@example.com`;
  await page.goto("/book?activity=guided-meditation&view=list");
  await page
    .getByRole("link", { name: /^Book / })
    .last()
    .click();
  await page.getByRole("textbox", { name: "Name" }).fill("Zelda Quimby");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(heading(page, "Your place is confirmed")).toBeVisible();
  const reference = await page.getByText(/^OC-[A-Z2-9]{8}$/).innerText();

  await page.goto("/admin/bookings");
  const search = page.getByRole("searchbox", { name: "Search" });
  await search.fill("Quimby");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText("No booking matches these filters.")).toBeVisible();
  await search.fill(reference);
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByRole("status").filter({ hasText: "1 booking" })).toBeVisible();
  await page.getByRole("link", { name: "Guided Meditation" }).click();
  await expect(page.getByRole("link", { name: "Z••• Q•••" })).toBeVisible();
  await page.reload(); // Drops the previous pages, whose search field holds the name.
  await expect(page.getByRole("link", { name: "Z••• Q•••" })).toBeVisible();
  const content = await page.content();
  expect(content).not.toContain("Quimby");
  expect(content).not.toContain(email);

  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByRole("button", { name: "Keep it" })).toBeFocused();
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await expect(page.getByText("the place was released and the payment voided")).toBeVisible();
  await expect(page.getByText("$14, voided")).toBeVisible();
});

test("creates an activity, a class and a booking, then cancels the class", async ({ page }) => {
  test.setTimeout(60_000);
  const name = `Sunrise Flow ${Date.now()}`;
  await page.goto("/admin/activities/new");
  await page.getByLabel("Name").fill(name);
  await page.getByRole("button", { name: "Create activity" }).click();
  await expect(page.getByText("Fill in this field.").first()).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue(name); // Nothing typed is lost.
  await expect(page.getByLabel("Summary")).toBeFocused();
  await page.getByLabel("Summary").fill("A quiet start.");
  await page.getByLabel("Description").fill("A slow flow at first light.");
  await page.getByLabel("Capacity").fill("6");
  await page.getByLabel("Price in US dollars").fill("21,50");
  await page.getByLabel("Ayu Paramita").check();
  await page.getByRole("button", { name: "Create activity" }).click();
  await expect(heading(page, name)).toBeVisible();

  await page.getByRole("link", { name: "See it on the website" }).click();
  await expect(heading(page, name)).toBeVisible();
  await expect(page.getByText("$21.50").first()).toBeVisible();

  await page.goto("/admin/calendar/new");
  await page.getByLabel("Activity").selectOption({ label: name });
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Date").fill(weekday(1, 42));
  await page.getByLabel("Start, Singapore time").fill("18:00");
  await page.getByRole("button", { name: "Create class" }).click();
  await saved(page, "is not available"); // Ayu stops at 16:00.
  await page.getByLabel("Start, Singapore time").fill("13:00");
  await page.getByRole("button", { name: "Create class" }).click();
  await expect(page.getByRole("heading", { name: "Guests, 0 of 6" })).toBeVisible();
  const classUrl = page.url();

  await page.goto("/admin/bookings/new");
  await page.getByLabel("Activity").selectOption({ label: `${name} (class)` });
  await page.getByRole("button", { name: "Show times" }).click();
  await page.getByRole("radio").first().check();
  await page.getByLabel("Name").fill("Test Guest");
  await page.getByLabel("Email").fill(`e2e-${crypto.randomUUID()}@example.com`);
  await page.getByRole("button", { name: "Create booking" }).click();
  await expect(heading(page, name)).toBeVisible();
  await expect(page.getByText("$21.50, nothing charged online")).toBeVisible();

  await page.goto(classUrl);
  await page.getByLabel("Capacity").fill("8");
  await page.getByRole("button", { name: "Save class" }).click();
  await expect(page.getByRole("heading", { name: "Guests, 1 of 8" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel class" }).click();
  await expect(page.getByText("1 booking will be cancelled with it.")).toBeVisible();
  await page.getByRole("button", { name: "Cancel class" }).click();
  await expect(page.getByRole("heading", { name: "Cancelled class" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Cancelled" })).toBeVisible();
});

test("books and moves an individual session", async ({ page }) => {
  await page.goto("/admin/bookings/new");
  await page.getByLabel("Activity").selectOption({ label: "Private Pilates Session (individual)" });
  await page.getByLabel("Date, individual sessions only").fill(weekday(4, 25));
  await page.getByRole("button", { name: "Show times" }).click();
  await page.getByLabel("With").selectOption({ label: "Claire Delmas" });
  await page.getByRole("radio", { name: "10:00" }).check();
  await page.getByLabel("Name").fill("Test Guest");
  await page.getByLabel("Email").fill(`e2e-${crypto.randomUUID()}@example.com`);
  await page.getByRole("button", { name: "Create booking" }).click();
  await expect(page.getByRole("heading", { name: "Change the person or time" })).toBeVisible();

  await page.getByLabel("Start, Singapore time").fill("03:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await saved(page, "is not available");
  await page.getByLabel("Start, Singapore time").fill("12:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await saved(page, "Session updated.");
  await expect(page.getByText(/12:00 to 12:55/)).toBeVisible();
});

test("sends a retreat request and processes it in the admin @mobile", async ({ page }) => {
  await page.goto("/retreats/move-and-restore");
  await page.getByRole("link", { name: "Enquire about this retreat" }).click();
  await expect(page.getByLabel("Programme")).toHaveValue("move-and-restore");
  await page.getByLabel("Earliest start").fill(day(50));
  await page.getByLabel("Latest end").fill(day(51));
  await page.getByLabel("Pilates").check();
  await page.getByLabel("Anything else, optional").fill("A secret surprise party");
  await page.getByLabel("Name").fill("Wanda Quimby");
  await page.getByLabel("Email").fill(`wanda-${crypto.randomUUID()}@example.com`);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("This is longer than the dates you chose.")).toBeVisible();
  await page.getByLabel("Latest end").fill(day(60));
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(heading(page, "Your request is recorded")).toBeVisible();
  const reference = await page.getByText(/^OR-[A-Z2-9]{8}$/).innerText();

  await page.goto("/admin/retreats");
  await page.getByRole("row").filter({ hasText: reference }).getByRole("link").click();
  await expect(heading(page, "W••• Q•••")).toBeVisible();
  await expect(page.getByText("Hidden, as a visitor wrote it.")).toBeVisible();
  expect(await page.content()).not.toMatch(/surprise|Quimby|wanda-/);
  await page.getByLabel("Status").selectOption("proposal_sent");
  await page.getByLabel("Proposed price in US dollars, optional").fill("1200");
  await page.getByLabel("Proposal", { exact: true }).fill("Five days in March.");
  await page.getByRole("button", { name: "Save request" }).click();
  await saved(page, "Request saved.");
  await page.reload();
  await expect(page.getByLabel("Status")).toHaveValue("proposal_sent");
  await expect(page.getByLabel("Proposed price in US dollars, optional")).toHaveValue("1200");
});

test("manages time off, retreat dates and settings", async ({ page }) => {
  await page.goto("/admin/staff");
  await page.getByRole("link", { name: "Noah Lindqvist" }).click();
  await page.getByLabel("First day").fill(day(1));
  await page.getByLabel("Last day, included").fill(day(8));
  await page.getByRole("button", { name: "Add time off" }).click();
  await saved(page, "Reassign or cancel it first"); // He teaches that week.
  await page.getByLabel("First day").fill(day(70));
  await page.getByLabel("Last day, included").fill(day(72));
  await page.getByRole("button", { name: "Add time off" }).click();
  await saved(page, "Time off added.");
  await page.getByRole("button", { name: /^Remove time off/ }).click();
  await expect(page.getByText("No time off is planned.")).toBeVisible();

  await page.goto("/admin/retreats");
  await page.getByRole("link", { name: "The Breathing Space" }).click();
  await page.getByLabel("First day").fill(day(80));
  await page.getByRole("button", { name: "Add date" }).click();
  await saved(page, "Date added.");

  const policy = `Free changes until the day before. ${Date.now()}`;
  await page.goto("/admin/settings");
  await page.getByLabel("Cancellation policy").fill(policy);
  await page.getByRole("button", { name: "Save settings" }).click();
  await saved(page, "Settings saved.");
  await page.goto("/cancellation-policy");
  await expect(page.getByText(policy)).toBeVisible();
});
