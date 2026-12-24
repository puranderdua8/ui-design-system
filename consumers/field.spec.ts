// ds-field and ds-input in every app, at /field.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { collectErrors } from "./console";

const box = (page: Page, name: string) =>
  page.getByRole("textbox", { name, exact: true });

const open = async (page: Page) => {
  await page.goto("/field");
  await page.waitForFunction(
    () => !!customElements.get("ds-field") && !!customElements.get("ds-input"),
  );
};

test.describe("with script", () => {
  let errors: string[];
  test.beforeEach(async ({ page }) => {
    errors = collectErrors(page);
    await open(page);
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test("label, help text, error and required mark", async ({ page }) => {
    await expect(box(page, "Email")).toHaveAccessibleDescription(
      "We send the receipt here.",
    );
    await expect(box(page, "Username")).toHaveAccessibleDescription(
      "That name is taken.",
    );
    await expect(box(page, "Username")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByRole("combobox", { name: "Plan" })).toBeVisible();
    await expect(box(page, "Note")).toBeVisible();
    const mark = await page
      .locator("label[for='email']")
      .evaluate((el) => getComputedStyle(el, "::after").content);
    expect(mark).toContain("*");
  });

  test("an error added and removed after load", async ({ page }) => {
    const note = box(page, "Note");
    await note.evaluate((el) =>
      el
        .closest("ds-field")!
        .insertAdjacentHTML("beforeend", `<p slot="error">Too short.</p>`),
    );
    await expect(note).toHaveAccessibleDescription("Too short.");
    await expect(note).toHaveAttribute("aria-invalid", "true");
    await note.evaluate((el) =>
      el.closest("ds-field")!.querySelector("[slot=error]")!.remove(),
    );
    await expect(note).not.toHaveAttribute("aria-invalid");
    await expect(note).not.toHaveAttribute("aria-describedby");
  });

  test("the browser's validation, submit and reset", async ({ page }) => {
    await box(page, "Name").fill("Ada");
    await page.getByRole("button", { name: "Save" }).click();
    const email = box(page, "Email");
    await expect(email).toBeFocused();
    expect(
      await email.evaluate((el: HTMLInputElement) => el.validity.valueMissing),
    ).toBe(true);
    await expect(page).toHaveURL(/\/field$/);
    await email.fill("ada@example.com");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(email).toHaveValue("");
    await email.fill("ada@example.com");
    await email.press("Enter");
    await expect(page).toHaveURL(/name=&email=ada%40example\.com/);
  });

  test("has no axe violation, light and dark", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const axe = async () =>
      (await new AxeBuilder({ page }).analyze()).violations.map(
        (v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`,
      );
    expect(await axe()).toEqual([]);
    await page.evaluate(() =>
      document.documentElement.setAttribute("data-ds-mode", "dark"),
    );
    expect(await axe()).toEqual([]);
  });
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("the fields are labelled and usable", async ({ page }) => {
    await page.goto("/field");
    await page.getByText("Name", { exact: true }).click();
    await expect(box(page, "Name")).toBeFocused();
    await expect(box(page, "Email")).toHaveAccessibleDescription(
      "We send the receipt here.",
    );
    await expect(box(page, "Username")).toHaveAccessibleDescription(
      "That name is taken.",
    );
    await box(page, "Name").fill("Ada");
    await box(page, "Email").fill("ada@example.com");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(/name=Ada&email=ada%40example\.com/);
  });
});
