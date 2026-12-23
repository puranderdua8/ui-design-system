// The one test file every consumer app must pass unchanged. It reads the page
// only by role, name and visible text, so it does not care what rendered it.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { collectErrors } from "./console";

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = collectErrors(page);
  await page.goto("/");
  await ready(page);
});

test.afterEach(() => expect(errors).toEqual([]));

// The hint is wired once the element runs.
const ready = async (page: Page) => {
  await expect(
    page.getByRole("button", { name: "Archive" }),
  ).toHaveAccessibleDescription("Hidden from lists, not deleted");
  await page.waitForFunction(
    () =>
      !!customElements.get("ds-tooltip") &&
      !!document.querySelector("ds-tooltip")?.shadowRoot,
  );
};

const axe = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`);
};

test("has no axe violation, light and dark", async ({ page }) => {
  // Colours must be at rest before they are measured.
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await axe(page)).toEqual([]);
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-ds-mode", "dark"),
  );
  expect(await axe(page)).toEqual([]);
});

test("the dark mode attribute changes the page's colours", async ({ page }) => {
  const background = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await background();
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-ds-mode", "dark"),
  );
  await expect.poll(background).not.toBe(light);
});

test("submits with Enter and with the button, and resets", async ({ page }) => {
  const name = page.getByRole("textbox", { name: "Name" });
  await name.fill("Ada");
  await name.press("Enter");
  await expect(page).toHaveURL(/\?name=Ada$/);
  await name.fill("Grace");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\?name=Grace$/);
  await name.fill("Linus");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(name).toHaveValue("");
});

test("shows the hint on keyboard focus and hides it on Escape", async ({
  page,
}) => {
  const hint = page.getByText("Hidden from lists, not deleted");
  await expect(hint).toBeHidden();
  // Tab from the field: Save, Reset, Archive. WebKit needs Alt to reach buttons.
  const tab = test.info().project.name.endsWith("webkit") ? "Alt+Tab" : "Tab";
  await page.getByRole("textbox", { name: "Name" }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press(tab);
  await expect(page.getByRole("button", { name: "Archive" })).toBeFocused();
  await expect(hint).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(hint).toBeHidden();
});
