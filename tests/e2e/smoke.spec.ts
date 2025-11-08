import { expect, test } from "@playwright/test";

test("landing page renders primary call to action", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /invoice extraction workflow/i,
    }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: /sign in to continue/i })).toBeVisible();
});
