import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { tabKey } from "./keys";

const paths = [
  "/components",
  "/components/typography",
  "/components/layout",
  "/components/forms",
  "/components/actions",
  "/components/display",
  "/about",
];

for (const path of paths) {
  test.describe(path, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
    });

    test("has one h1 and headings in order", async ({ page }) => {
      await expect(page.locator("h1")).toHaveCount(1);
      const levels = await page
        .locator("h1, h2, h3, h4, h5, h6")
        .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
      expect(levels[0]).toBe(1);
      levels.slice(1).forEach((level, i) => {
        expect(level - levels[i]).toBeLessThanOrEqual(1);
      });
    });

    test("has no axe violations", async ({ page }) => {
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });

    test("320px viewport has no horizontal scroll", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  });
}

test.describe("Link examples", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/components/actions");
  });

  test("external link is announced and opens safely", async ({ page }) => {
    const link = page.getByRole("link", {
      name: "@puranderdua/ui on npm (opens in a new tab)",
    });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  });

  test("next/link example activates by keyboard", async ({ page }) => {
    const link = page.getByRole("link", { name: "Forms" });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/components\/forms$/);
  });

  test("inline link is reachable with Tab and underlined", async ({
    page,
    browserName,
  }) => {
    const link = page.getByRole("link", { name: "component overview" });
    await expect(link).toHaveCSS("text-decoration-line", "underline");
    for (
      let i = 0;
      i < 40 && !(await link.evaluate((el) => el === document.activeElement));
      i++
    ) {
      await page.keyboard.press(tabKey(browserName));
    }
    await expect(link).toBeFocused();
  });
});

test.describe("AlertDialog example", () => {
  test("opens on Cancel, ignores outside clicks, and returns focus", async ({
    page,
  }) => {
    await page.goto("/components/actions");
    await page.waitForLoadState("networkidle");
    const trigger = page.getByRole("button", { name: "Delete project" });
    await trigger.click();
    const dialog = page.getByRole("alertdialog", {
      name: "Delete this project?",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Keep it" })).toBeFocused();
    // Radix hides the rest of the page while the dialog is open, so the skip
    // link trips aria-hidden-focus and the dialog itself has no landmark.
    // Firefox does not run axe here: it crashes the page (see e2e/axe.ts).
    if (page.context().browser()?.browserType().name() !== "firefox") {
      const results = await new AxeBuilder({ page })
        .disableRules(["region", "aria-hidden-focus"])
        .analyze();
      expect(results.violations).toEqual([]);
    }
    await page.mouse.click(2, 2);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("index and navigation", () => {
  test("every category card has a component count and no 'Coming in'", async ({
    page,
  }) => {
    await page.goto("/components");
    const cards = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 2 }) });
    await expect(cards).toHaveCount(5);
    for (const name of [
      "Typography",
      "Layout",
      "Forms",
      "Actions",
      "Display",
    ]) {
      const card = cards.filter({ has: page.getByRole("heading", { name }) });
      await expect(card).not.toContainText("Coming in");
      await expect(card).toContainText(/\d+ components/);
    }
    await expect(page.getByText("25 components in")).toBeVisible();
  });

  test("the current page is marked in the header", async ({ page }) => {
    await page.goto("/components/layout");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Components" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.getByRole("link", { name: "About" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("the skip link moves focus to the main content", async ({
    page,
    browserName,
  }) => {
    await page.goto("/components");
    await page.keyboard.press(tabKey(browserName));
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
    await expect(page.locator("main")).toBeFocused();
  });

  test("page titles use the site template", async ({ page }) => {
    await page.goto("/components/layout");
    await expect(page).toHaveTitle("Layout — UI Design System");
  });
});

test.describe("demo source", () => {
  test("the code shown is the code that rendered", async ({ page }) => {
    await page.goto("/components/layout");
    const code = page.getByRole("region", { name: "Grid code" });
    // Closed by default: the code is not on screen until someone asks for it.
    await expect(code).toBeHidden();
    await page.locator("#grid").getByText("Show code", { exact: true }).click();
    await expect(code).toContainText(
      'import { Grid, Stack } from "@puranderdua/ui"',
    );
    await expect(code).toContainText('<Grid cols={3} gap="sm">');
  });

  test("Copy puts the shown code on the clipboard and says so", async ({
    page,
    context,
    browserName,
  }) => {
    // Only Chromium lets a test grant clipboard access.
    test.skip(
      browserName !== "chromium",
      "clipboard permission is Chromium-only",
    );
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/components/layout");
    await page.locator("#grid").getByText("Show code", { exact: true }).click();
    await page.getByRole("button", { name: "Copy Grid code" }).click();
    await expect(page.locator("#grid").getByRole("status")).toHaveText(
      "Copied",
    );
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('<Grid cols={3} gap="sm">');
  });

  test("with every code block open there are no axe violations", async ({
    page,
  }) => {
    await page.goto("/components/forms");
    await page.evaluate(() => {
      document.querySelectorAll("details").forEach((d) => (d.open = true));
    });
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("On this page", () => {
  test("lists every example and each link reaches its section", async ({
    page,
  }) => {
    await page.goto("/components/actions");
    const nav = page.getByRole("navigation", { name: "On this page" });
    const links = nav.getByRole("link");
    const sections = page.locator("main section");
    await expect(links).toHaveCount(await sections.count());
    await nav.getByRole("link", { name: "Disabled" }).click();
    await expect(page).toHaveURL(/#disabled$/);
    await expect(page.locator("#disabled")).toBeInViewport();
  });

  test("every example says what the component is for", async ({ page }) => {
    await page.goto("/components/forms");
    const sections = page.locator("main section");
    const count = await sections.count();
    for (let i = 0; i < count; i++) {
      // heading, then the plain purpose line, which is not empty.
      await expect(sections.nth(i).locator("p").first()).not.toBeEmpty();
    }
  });
});

for (const width of [768, 1024, 1280]) {
  test(`layout page has no horizontal scroll at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/components/layout");
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
}

test("header nav reaches the showcase", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "Components" })
    .click();
  await expect(page).toHaveURL(/\/components$/);
});
