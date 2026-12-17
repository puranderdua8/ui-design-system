import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/components/forms");
  // Keyboard handlers exist only after hydration.
  await page.waitForLoadState("networkidle");
});

test.describe("keyboard operation", () => {
  test("Input takes typed text", async ({ page }) => {
    const input = page.getByLabel("Default");
    await input.focus();
    await page.keyboard.type("hello");
    await expect(input).toHaveValue("hello");
  });

  test("Checkbox toggles with Space", async ({ page }) => {
    const box = page.getByRole("checkbox", { name: "Unchecked" });
    await box.focus();
    await page.keyboard.press("Space");
    await expect(box).toBeChecked();
    await page.keyboard.press("Space");
    await expect(box).not.toBeChecked();
  });

  test("RadioGroup moves with arrow keys and skips disabled items", async ({
    page,
  }) => {
    const free = page.getByRole("radio", { name: "Free" });
    await free.focus();
    // Radix checks a radio on arrow keys only while the key is still down when
    // focus lands (it moves focus on a timeout), so hold the key; `press`
    // releases it too early on a slow runner.
    await page.keyboard.down("ArrowDown");
    const team = page.getByRole("radio", { name: "Team" });
    await expect(team).toBeFocused();
    await expect(team).toBeChecked();
    await page.keyboard.up("ArrowDown");
    await page.keyboard.down("ArrowDown");
    await expect(free).toBeFocused();
    await expect(free).toBeChecked();
    await page.keyboard.up("ArrowDown");
  });

  test("Select opens with the keyboard and picks an option", async ({
    page,
  }) => {
    const trigger = page.getByRole("combobox", { name: "Produce" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    // Radix moves focus into the list on a timeout after it opens. A key pressed
    // before that lands is lost, so wait for each focus move before the next key.
    await expect(page.getByRole("option", { name: "Apple" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Banana" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(trigger).toContainText("Banana");
    await expect(trigger).toBeFocused();
  });

  test("Slider moves with arrow keys and jumps with Home and End", async ({
    page,
  }) => {
    const thumb = page.getByRole("slider", { name: "Text size" });
    await thumb.focus();
    await expect(thumb).toHaveAttribute("aria-valuenow", "16");
    await expect(thumb).toHaveAttribute("aria-valuetext", "16 pixels");
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "17");
    await page.keyboard.press("End");
    await expect(thumb).toHaveAttribute("aria-valuenow", "24");
    await page.keyboard.press("Home");
    await expect(thumb).toHaveAttribute("aria-valuenow", "12");
    await expect(
      page.getByRole("slider", { name: "Lowest price" }),
    ).toBeVisible();
    await expect(
      page.getByRole("slider", { name: "Highest price" }),
    ).toBeVisible();
  });

  test("RadioCard is chosen by clicking anywhere on the card", async ({
    page,
  }) => {
    const crisp = page.getByRole("radio", { name: "Crisp" });
    await expect(crisp).toBeChecked();
    await page.getByRole("radio", { name: "Warm" }).click();
    await expect(page.getByRole("radio", { name: "Warm" })).toBeChecked();
    await expect(crisp).not.toBeChecked();
  });

  test("ToggleGroup keeps one pressed, or several", async ({ page }) => {
    const left = page.getByRole("radio", { name: "Left" });
    await expect(left).toBeChecked();
    await page.getByRole("radio", { name: "Right" }).click();
    await expect(page.getByRole("radio", { name: "Right" })).toBeChecked();
    await expect(left).not.toBeChecked();

    const bold = page.getByRole("button", { name: "Bold" });
    const italic = page.getByRole("button", { name: "Italic" });
    await expect(bold).toHaveAttribute("aria-pressed", "true");
    await italic.click();
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(bold).toHaveAttribute("aria-pressed", "true");
  });

  test("Select closes with Escape", async ({ page }) => {
    const trigger = page.getByRole("combobox", { name: "Produce" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
  });
});

test.describe("validation form", () => {
  const messages = {
    Email: "Enter your email address.",
    Country: "Choose your country.",
    "Contact me by": "Choose how we should contact you.",
    "I accept the terms": "Accept the terms to continue.",
  };

  test("errors are announced and linked to their controls", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Sign up" }).click();

    const email = page.getByRole("textbox", { name: /^Email/ });
    await expect(email).toHaveAttribute("aria-invalid", "true");
    const country = page.getByRole("combobox", { name: /^Country/ });
    await expect(country).toHaveAttribute("aria-invalid", "true");
    const terms = page.getByRole("checkbox", { name: /^I accept the terms/ });
    await expect(terms).toHaveAttribute("aria-invalid", "true");

    for (const message of Object.values(messages)) {
      await expect(
        page.getByRole("alert").filter({ hasText: message }),
      ).toBeVisible();
    }

    // aria-describedby on each control points at its error message.
    for (const [control, message] of [
      [email, messages.Email],
      [country, messages.Country],
      [terms, messages["I accept the terms"]],
    ] as const) {
      const ids = (await control.getAttribute("aria-describedby")) ?? "";
      const text = await page.evaluate(
        (list) =>
          list
            .split(" ")
            .map((id) => document.getElementById(id)?.textContent ?? "")
            .join(" "),
        ids,
      );
      expect(text).toContain(message);
    }
    const group = page.getByRole("radiogroup", { name: /^Contact me by/ });
    await expect(group).toHaveAttribute("aria-invalid", "true");
  });

  test("a bad email gets its own message, then a valid form succeeds", async ({
    page,
  }) => {
    await page.getByRole("textbox", { name: /^Email/ }).fill("nope");
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "like name@example.com" }),
    ).toBeVisible();

    await page.getByRole("textbox", { name: /^Email/ }).fill("a@b.co");
    await page.getByRole("combobox", { name: /^Country/ }).click();
    await page.getByRole("option", { name: "India" }).click();
    await page.getByRole("radio", { name: "Email" }).check();
    await page.getByRole("checkbox", { name: /^I accept the terms/ }).check();
    await page.getByRole("button", { name: "Sign up" }).click();

    await expect(page.locator("form").getByRole("alert")).toHaveCount(0);
    // A Slider's value is an <output> (role status), so pick the form's message.
    await expect(
      page.getByRole("status").filter({ hasText: "Thanks" }),
    ).toBeVisible();
  });

  test("the form is axe clean with errors showing", async ({ page }) => {
    await page.getByRole("button", { name: "Sign up" }).click();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("the form is axe clean with a Select open", async ({ page }) => {
    // An option's colours fade (`ds-transition`), and Firefox and WebKit run axe while
    // the highlighted option is mid-fade (a colour between the two, 2.77:1). Reduced
    // motion switches the fade off, so axe reads the settled colours, which the contrast
    // matrix already checks.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("combobox", { name: "Produce" }).click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect
      .poll(() =>
        page
          .getByRole("listbox")
          .evaluate((el) => el.getAnimations({ subtree: true }).length),
      )
      .toBe(0);
    // Scoped to the list: Radix aria-hides the rest of the page while it is
    // open (including the off-screen skip link), and the portalled list sits
    // outside any landmark by design.
    const results = await new AxeBuilder({ page })
      .include('[role="listbox"]')
      .disableRules(["region"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
