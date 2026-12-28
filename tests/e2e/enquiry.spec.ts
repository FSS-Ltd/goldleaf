import { expect, test, type Page } from "@playwright/test";

const send = (page: Page) => page.getByRole("button", { name: "Send enquiry" }).click();
const choose = (page: Page, group: string, option: string) =>
  page.getByRole("group", { name: group }).getByText(option, { exact: true }).click();

async function fillShared(page: Page) {
  await page.getByLabel("Your name").fill("Sam Parent");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByLabel("Your area or postcode district").fill("TN23");
  await page.getByRole("checkbox").check();
}

test("empty enquiry shows field errors and moves focus to the summary", async ({ page }) => {
  await page.goto("/enquire");
  await send(page);
  await expect(page.getByText("Please enter your name")).toBeVisible();
  await expect(page.getByText("Please enter a valid email address")).toBeVisible();
  await expect(page.getByText("Please tick the box so we can reply to you")).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Please check the fields" })).toBeFocused();
});

test("Early Years enquiry succeeds (dev dry run, no key)", async ({ page }) => {
  await page.goto("/enquire");
  await expect(page.getByText("Days a week you would like")).toBeHidden();
  await expect(page.getByText("Subjects needed")).toBeHidden();
  await fillShared(page);
  await page.getByText("3 years").click();
  await expect(page.getByText("Subjects needed")).toBeHidden();
  await choose(page, "Days a week you would like", "3");
  await choose(page, "Where would you like sessions", "At our home");
  await send(page);
  await expect(page.getByRole("heading", { name: "Thank you" })).toBeVisible();
});

test("Primary enquiry succeeds (dev dry run, no key)", async ({ page }) => {
  await page.goto("/enquire");
  await fillShared(page);
  await page.getByText("7 years").click();
  await expect(page.getByText("Where would you like sessions")).toBeHidden();
  await choose(page, "Sessions a week you would like", "2");
  await page.getByRole("textbox", { name: "Subjects needed" }).fill("maths and reading");
  await choose(page, "Is your child home-educated or at school", "At school");
  await send(page);
  await expect(page.getByRole("heading", { name: "Thank you" })).toBeVisible();
});

test("a failed submit keeps every value", async ({ page }) => {
  await page.goto("/enquire");
  await page.getByLabel("Your name").fill("Sam Parent");
  await page.getByText("7 years").click();
  await choose(page, "Sessions a week you would like", "2");
  await choose(page, "Is your child home-educated or at school", "Home-educated");
  await page.getByRole("checkbox").check();

  // Twice: React resets the form after every action.
  for (let i = 0; i < 2; i++) {
    await send(page);
    await expect(page.getByText("Please tell us the subjects needed")).toBeVisible();
    await expect(page.getByLabel("Your name")).toHaveValue("Sam Parent");
    await expect(page.getByRole("radio", { name: "7 years" })).toBeChecked();
    await expect(page.getByRole("group", { name: "Sessions a week you would like" }).getByRole("radio", { name: "2" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Home-educated" })).toBeChecked();
    await expect(page.getByRole("checkbox")).toBeChecked();
  }
});
