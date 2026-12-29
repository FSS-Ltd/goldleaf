import { expect, test } from "@playwright/test";

const routes = [
  "/", "/tutoring", "/tutoring/early-years", "/tutoring/primary", "/home-education/explorers",
  "/home-education/curriculum", "/books", "/free-resources", "/how-we-teach", "/about", "/enquire", "/privacy", "/terms",
];

for (const path of routes) {
  test(`${path} returns 200 with one h1`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("sitemap and robots respond", async ({ request }) => {
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect((await request.get("/robots.txt")).status()).toBe(200);
});

test("/home-education redirects to Explorers", async ({ page }) => {
  await page.goto("/home-education");
  await expect(page).toHaveURL(/\/home-education\/explorers$/);
});

test("home sections follow the client's order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main").locator("h1, h2")).toHaveText([
    "Helping children love learning, from first sounds to confident learners",
    "Find your route",
    "Meet Deborah",
    "Free resources",
    "Questions parents ask",
    "Ready to ask about a place?",
  ]);
});

test("tutoring shows both price tables", async ({ page }) => {
  await page.goto("/tutoring");
  await expect(page.getByRole("heading", { level: 2, name: "Early Years, ages 2 to 4" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Primary, ages 5 to 11" })).toBeVisible();
  const early = page.getByRole("table", { name: /Early Years, ages 2 to 4\. Prices/ });
  await expect(early).toContainText("£60 a session");
  await expect(early).toContainText("£270");
  await expect(early).toContainText("£1,170");
  const primary = page.getByRole("table", { name: /Primary, ages 5 to 11\. One to one prices/ });
  await expect(primary).toContainText("£659");
  await expect(primary.getByRole("row", { name: /Recommended/ })).toContainText("£494");
});

test("Early Years pricing keeps the standard table", async ({ page }) => {
  await page.goto("/tutoring/early-years#pricing");
  const table = page.locator("#pricing table");
  await expect(table).toContainText("£1,170");
  await expect(table).not.toContainText("£250");
  await expect(page.getByText("Founding places are full")).toHaveCount(0);
});

test("unknown route shows the custom 404", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "This page has not sprouted yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to the home page" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
});

test("home hero draws a 3D canvas without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && !m.text().includes("_vercel") && errors.push(m.text()));
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("desktop menu group opens, closes on Escape and on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("banner").getByRole("navigation", { name: "Main" });
  const button = nav.getByRole("button", { name: "Tutoring" });
  const link = nav.getByRole("link", { name: "Primary, ages 5 to 11" });

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await link.click();
  await expect(page).toHaveURL(/\/tutoring\/primary$/, { timeout: 15_000 });
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu lists grouped pages and closes on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#mobile-menu");
  await expect(menu.getByRole("link", { name: "Goldleaf Explorers" })).toBeVisible();
  await menu.getByRole("link", { name: "Books" }).click();
  await expect(page).toHaveURL(/\/books$/, { timeout: 15_000 });
  await expect(menu).toBeHidden();
});

test("navigation renders without transition errors", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("_vercel")) errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("link", { name: "See our tutoring" }).click();
  await expect(page).toHaveURL(/\/tutoring$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Tutoring for ages 2 to 11 in Ashford, Kent" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveCount(1);
  await page.getByRole("link", { name: "About", exact: true }).first().click();
  await expect(page).toHaveURL(/\/about$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Meet Deborah, your Goldleaf tutor" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("the logo returns to the top of the home page", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("banner").getByRole("link", { name: "Goldleaf Learning, home" }).click();
  await expect(page).toHaveURL("/", { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: /Helping children love learning/ })).toBeInViewport();
  await page.waitForTimeout(1000); // a smooth scroll would still be moving
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
