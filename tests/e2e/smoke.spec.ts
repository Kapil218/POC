import { expect, test } from "@playwright/test";

test("user can reach the products page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "View products" }).click();
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
  await expect(page.getByText("Sample product")).toBeVisible();
});
