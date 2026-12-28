import { expect, test } from "@playwright/test";

test("Explorers waiting list needs consent, then succeeds (dev dry run, no key)", async ({ page }) => {
  await page.goto("/home-education/explorers");
  const button = page.getByRole("button", { name: "Join the waiting list" });
  const consent = page.getByRole("checkbox", { name: /Email me about Goldleaf Explorers/ });
  await expect(consent).not.toBeChecked();
  await page.getByLabel("Email", { exact: true }).fill("sam@example.com");
  await button.click();
  await expect(page.getByText("Please tick the box so we can email you")).toBeVisible();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue("sam@example.com");
  await consent.check();
  await button.click();
  await expect(page.getByRole("status")).toContainText("when there is news about Goldleaf Explorers");
});
