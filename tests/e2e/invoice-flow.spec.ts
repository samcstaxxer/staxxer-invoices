import path from "node:path";
import { expect, test } from "@playwright/test";

const FIXTURE_FILE = path.resolve(__dirname, "../fixtures/bol_nl_simple.pdf");

test("upload → parse → review → export flow", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Email").fill("accountant@staxxer.local");
  await page.getByLabel("Password").fill("staxxer123");
  await page.getByRole("button", { name: /sign in/i }).click();

  await page.waitForURL("**/dashboard");
  await expect(page.getByRole("heading", { name: /invoice dashboard/i })).toBeVisible();

  await page.goto("/upload");
  await page.locator('input[type="file"]').setInputFiles(FIXTURE_FILE);

  await expect(page.getByText("Parsing invoices…")).toBeVisible();
  await expect(page.getByText("Parsing invoices…")).toBeHidden({ timeout: 20_000 });

  const reviewLink = page.getByRole("link", { name: /open review/i }).first();
  await reviewLink.waitFor({ timeout: 10_000 });
  await reviewLink.click();

  await page.waitForURL("**/review/**");
  await expect(
    page.getByRole("heading", { name: /review invoice/i, level: 1 }),
  ).toBeVisible();

  await page.locator('input[name="supplierName"]').fill("Bol.com B.V. (edited)");
  await page.getByRole("button", { name: /save/i }).first().click();

  await expect(page.getByText("Invoice saved successfully.")).toBeVisible({
    timeout: 10_000,
  });

  await page.getByRole("button", { name: /export/i }).first().click();
  await expect(page.getByText("Export generated successfully.")).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.getByText(/export payload/i)).toBeVisible();
});

