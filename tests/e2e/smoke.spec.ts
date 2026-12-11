import { expect, test } from "@playwright/test";

test("user can reach the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
});
