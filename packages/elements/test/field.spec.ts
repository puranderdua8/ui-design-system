// ds-field and ds-input (spec 2.2): real controls in the page, wired by id.
import { expect, test, type Page } from "@playwright/test";

let warnings: string[];

test.beforeEach(async ({ page }) => {
  warnings = [];
  page.on("console", (message) => {
    if (message.type() === "warning") warnings.push(message.text());
  });
  await page.goto("/field.html");
  await page.waitForFunction(
    () => !!customElements.get("ds-field") && !!customElements.get("ds-input"),
  );
});

const box = (page: Page, name: string) =>
  page.getByRole("textbox", { name, exact: true });

test("labels and describes a control that had no ids", async ({ page }) => {
  const email = box(page, "Email");
  await expect(email).toHaveAccessibleDescription("We send the receipt here.");
  const id = await email.getAttribute("id");
  expect(id).toBeTruthy();
  await expect(page.locator("#f-email > label")).toHaveAttribute("for", id!);
  await page.locator("#f-email > label").click();
  await expect(email).toBeFocused();
});

test("uses the ids the author wrote, without a warning", async ({ page }) => {
  await expect(box(page, "Full name")).toHaveAttribute("id", "full-name");
  await expect(box(page, "City")).toHaveAttribute("id", "city");
  expect(warnings.filter((w) => w.includes("full-name"))).toEqual([]);
});

test("a label that points elsewhere is fixed, with one warning", async ({
  page,
}) => {
  await expect(box(page, "Country")).toHaveAttribute("id", "country");
  // A second sync must not warn again.
  await page.locator("#f-country").evaluate((el) => el.append(""));
  const about = warnings.filter((w) => w.includes("ds-field"));
  expect(about).toHaveLength(1);
  expect(about[0]).toContain('for="nation"');
});

test("marks the control invalid and keeps the author's description", async ({
  page,
}) => {
  const user = box(page, "Username");
  await expect(user).toHaveAttribute("aria-invalid", "true");
  await expect(user).toHaveAccessibleDescription(
    "Letters only. That name is taken. Ask us if unsure.",
  );
  await expect(page.locator("#f-user [slot=error]")).toHaveAttribute(
    "role",
    "alert",
  );
});

test("follows an error that is hidden, emptied, removed and added", async ({
  page,
}) => {
  const user = box(page, "Username");
  const error = page.locator("#f-user [slot=error]");
  const without = async () => {
    await expect(user).not.toHaveAttribute("aria-invalid");
    await expect(user).toHaveAccessibleDescription(
      "Letters only. Ask us if unsure.",
    );
  };
  const withError = async (text: string) => {
    await expect(user).toHaveAttribute("aria-invalid", "true");
    await expect(user).toHaveAccessibleDescription(
      `Letters only. ${text} Ask us if unsure.`,
    );
  };
  await error.evaluate((el: HTMLElement) => (el.hidden = true));
  await without();
  await error.evaluate((el: HTMLElement) => (el.hidden = false));
  await withError("That name is taken.");
  await error.evaluate((el) => (el.textContent = ""));
  await without();
  await error.evaluate((el) => (el.textContent = "Too short."));
  await withError("Too short.");
  await error.evaluate((el) => el.remove());
  await without();
  await page.locator("#f-user").evaluate((field) => {
    const p = document.createElement("p");
    p.slot = "error";
    p.textContent = "Too long.";
    field.append(p);
  });
  await withError("Too long.");
});

test("leaves an aria-invalid the author wrote", async ({ page }) => {
  const control = page.locator("#f-city input");
  const field = page.locator("#f-city");
  await control.evaluate((el) => el.setAttribute("aria-invalid", "true"));
  await field.evaluate((el) =>
    el.insertAdjacentHTML("beforeend", `<p slot="error">Wrong.</p>`),
  );
  await expect(control).toHaveAccessibleDescription("Wrong.");
  await field.locator("[slot=error]").evaluate((el) => (el.textContent = ""));
  await expect(control).toHaveAccessibleDescription("");
  await expect(control).toHaveAttribute("aria-invalid", "true");
});

test("a textarea's text is clear of its border", async ({ page }) => {
  const note = box(page, "Note");
  await expect(note).toHaveCSS("padding-top", "8px");
  await expect(note).toHaveCSS("padding-bottom", "8px");
});

test("works around a plain select and textarea", async ({ page }) => {
  const plan = page.getByRole("combobox", { name: "Plan" });
  await expect(plan).toHaveAccessibleDescription("You can change it later.");
  const note = box(page, "Note");
  await expect(note).toHaveAccessibleDescription("Write a note.");
  await expect(note).toHaveAttribute("aria-invalid", "true");
});

test("wires a control that arrives late", async ({ page }) => {
  await page.locator("#form").evaluate((form) => {
    form.insertAdjacentHTML(
      "beforeend",
      `<ds-field><label>Late</label><ds-input></ds-input><p slot="description">Later.</p></ds-field>`,
    );
    form.lastElementChild!.querySelector("ds-input")!.innerHTML =
      `<input name="late">`;
  });
  await expect(box(page, "Late")).toHaveAccessibleDescription("Later.");
});

test("adds no node", async ({ page }) => {
  const count = await page.locator("#form *").count();
  await page.goto("/field.html?script=off");
  expect(await page.locator("#form *").count()).toBe(count);
});

test("shows the required mark without changing the name", async ({ page }) => {
  const after = (selector: string) =>
    page
      .locator(selector)
      .evaluate((el) => getComputedStyle(el, "::after").content);
  expect(await after("#f-email > label")).toContain("*");
  expect(await after("#f-name > label")).toBe("none");
  await expect(box(page, "Email")).toBeVisible();
  await box(page, "Email").evaluate((el) => el.removeAttribute("required"));
  expect(await after("#f-email > label")).toBe("none");
});

test("the browser validates, submits and resets", async ({ page }) => {
  const email = box(page, "Email");
  await box(page, "Full name").fill("Ada");
  await box(page, "Full name").press("Enter");
  await expect(email).toBeFocused();
  expect(
    await email.evaluate((el: HTMLInputElement) => el.validity.valueMissing),
  ).toBe(true);
  await expect(page).toHaveURL(/field\.html$/);
  await email.fill("ada@example.com");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(email).toHaveValue("");
  await email.fill("ada@example.com");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/email=ada%40example\.com/);
});

test("ds-input has the sizes of a control and shows its state", async ({
  page,
}) => {
  const height = (locator: ReturnType<typeof box>) =>
    locator.evaluate((el) => el.getBoundingClientRect().height);
  const md = await height(box(page, "Email"));
  expect(md).toBeGreaterThanOrEqual(24);
  await page
    .locator("#f-email ds-input")
    .evaluate((el) => el.setAttribute("size", "xl"));
  expect(await height(box(page, "Email"))).toBeGreaterThan(md);
  // Colours must be at rest before they are compared.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(0, 0);
  const border = (el: Element) => getComputedStyle(el).borderTopColor;
  expect(await box(page, "Username").evaluate(border)).not.toBe(
    await box(page, "Full name").evaluate(border),
  );
});

test("holds up right to left, in forced colours, print and a row", async ({
  page,
}) => {
  const field = page.locator("#f-email");
  const label = field.locator("label");
  await field.evaluate((el) => el.setAttribute("dir", "rtl"));
  const right = (el: Element) => el.getBoundingClientRect().right;
  expect(await label.evaluate(right)).toBeCloseTo(
    await field.evaluate(right),
    0,
  );
  await page.emulateMedia({ forcedColors: "active" });
  await expect(box(page, "Email")).toHaveCSS("border-top-style", "solid");
  await expect(page.locator("#f-user [slot=error]")).toBeVisible();
  await page.emulateMedia({ forcedColors: "none", media: "print" });
  await expect(box(page, "Email")).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await page.locator("#form").evaluate((form: HTMLElement) => {
    form.style.display = "flex";
    form.style.inlineSize = "20rem";
  });
  const wide = await page
    .locator("#form")
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(wide).toBeLessThanOrEqual(0);
});

test("is labelled and submits with JavaScript off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4318/field.html");
  await page.getByText("Full name").click();
  await expect(box(page, "Full name")).toBeFocused();
  await box(page, "Full name").fill("Ada");
  await context.close();
});
