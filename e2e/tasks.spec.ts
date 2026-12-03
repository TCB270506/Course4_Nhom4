import { expect, test } from "@playwright/test";

// Main flow of US-01 in a real browser: client + API + SQLite (e2e.db).
test("create a task, see it in the list, delete it", async ({ page }) => {
  const stamp = Date.now(); // unique titles -> the test does not depend on existing data
  const older = `E2E older ${stamp}`;
  const title = `E2E demo ${stamp}`;

  await page.goto("/");
  for (const t of [older, title]) {
    await page.getByLabel("Title").fill(t);
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: t })).toBeVisible();
  }

  // US-01 AC1: the new task appears at the TOP of the list, with status "To do"
  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(page.getByRole("listitem").first()).toContainText(title);
  await expect(row).toContainText("To do");

  // ...and is still at the top after reload -> saved by the API, ordered newest first
  await page.reload();
  await expect(page.getByRole("listitem").first()).toContainText(title);

  page.once("dialog", (dialog) => dialog.accept()); // confirm "Delete task ...?"
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(title)).toHaveCount(0);

  // Gone after reload as well (US-01 AC5)
  await page.reload();
  await expect(page.getByRole("heading", { name: /Tasks \(/ })).toBeVisible();
  await expect(page.getByText(title)).toHaveCount(0);
  await expect(page.getByText(older)).toBeVisible(); // only the chosen task was deleted
});
