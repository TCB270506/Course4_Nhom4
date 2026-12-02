import { expect, test } from "@playwright/test";

// Main flow of US-01: create a task, see it (also after reload), delete it, it is gone.
test("create and delete a task", async ({ page }) => {
  const title = `E2E demo ${Date.now()}`; // unique -> does not depend on existing data
  await page.goto("/");

  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Assignee").fill("Lan");
  await page.getByRole("button", { name: "Add" }).click();

  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row).toBeVisible();
  await expect(row).toContainText("Lan");
  await expect(row).toContainText("To do");

  await page.reload();
  await expect(row).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept()); // window.confirm before delete
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText(title)).toHaveCount(0);

  await page.reload();
  await expect(page.getByText(title)).toHaveCount(0);
});
