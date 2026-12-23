// Theme, mode and direction as attributes (S69, spec 3.6): a plain HTML page,
// the boot script from docs/themes.md, and overlays opened from a ThemeScope.
import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

type Theme = { vars: Vars; dark: { vars: Vars } };
type Vars = Record<string, string>;

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");
const themes = Object.fromEntries(
  ["base", "corporate", "nature", "quirky", "aurora"].map((name) => [
    name,
    JSON.parse(read(`../../tokens/src/generated/themes/${name}.json`)) as Theme,
  ]),
);

// The colour as the browser writes a computed one.
const computed = (page: Page, colour: string) =>
  page.evaluate((value) => {
    const probe = document.body.appendChild(document.createElement("div"));
    probe.style.backgroundColor = value;
    const result = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return result;
  }, colour);

const expectColours = async (
  page: Page,
  element: Locator,
  theme: string,
  mode: "light" | "dark",
) => {
  const { vars, dark } = themes[theme]!;
  const values = mode === "dark" ? { ...vars, ...dark.vars } : vars;
  const label = `${theme} ${mode}: ${await element.evaluate((el) => el.firstChild?.textContent?.trim())}`;
  for (const [property, name] of [
    ["background-color", "--ds-surface-canvas"],
    ["color", "--ds-text-primary"],
    ["border-top-color", "--ds-surface-brand"],
  ] as const)
    await expect(element, label).toHaveCSS(
      property,
      await computed(page, values[name]!),
    );
  await expect(element, label).toHaveCSS("color-scheme", mode);
};

const checkPage = async (
  page: Page,
  pageMode: "light" | "dark",
  system: "light" | "dark",
) => {
  const boxes = await page.locator("[data-expect]").all();
  expect(boxes.length).toBeGreaterThan(10);
  for (const box of boxes) {
    const [theme, mode] = (await box.getAttribute("data-expect"))!.split(" ");
    const resolved =
      mode === "page" ? pageMode : mode === "system" ? system : mode;
    await expectColours(page, box, theme!, resolved as "light" | "dark");
  }
};

test.describe("attributes on a plain page", () => {
  test("themes and modes nest in any order", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/plain.html");
    await checkPage(page, "light", "light");
    // The reverse: a dark page with the same blocks, and a dark system.
    await page.emulateMedia({ colorScheme: "dark" });
    await page.evaluate(() => {
      document.documentElement.dataset.dsMode = "dark";
    });
    await checkPage(page, "dark", "dark");
  });

  test("dir nests", async ({ page }) => {
    await page.goto("/plain.html");
    for (const [id, direction] of [
      ["rtl", "rtl"],
      ["ltr", "ltr"],
      ["rtl-again", "rtl"],
    ] as const)
      await expect(page.getByTestId(id)).toHaveCSS("direction", direction);
  });
});

// The script exactly as the docs give it to copy.
const bootScript = /<!-- boot script -->\s*```html\n([\s\S]*?)```/.exec(
  read("../../../docs/themes.md"),
)?.[1];

test.describe("boot script", () => {
  // `first` is what the page looked like when the parser reached the body,
  // before anything could have been painted.
  const open = async (page: Page, script: string) => {
    await page.route("**/boot.html", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><html lang="en" data-ds-theme="base"><head>
${script}<link rel="stylesheet" href="/plain.css" /></head><body class="box">
<script>window.first = getComputedStyle(document.body).backgroundColor;</script>
page</body></html>`,
      }),
    );
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/boot.html");
  };
  const first = (page: Page) =>
    page.evaluate(() => (window as unknown as { first: string }).first);
  const canvas = (page: Page, mode: "light" | "dark") =>
    computed(
      page,
      mode === "dark"
        ? themes.base!.dark.vars["--ds-surface-canvas"]!
        : themes.base!.vars["--ds-surface-canvas"]!,
    );

  test("a stored mode applies before the first paint", async ({ page }) => {
    expect(bootScript).toContain("ds-mode");
    await open(page, bootScript!);
    expect(await first(page)).toBe(await canvas(page, "light"));

    for (const mode of ["dark", "light"] as const) {
      await page.evaluate((m) => localStorage.setItem("ds-mode", m), mode);
      await page.reload();
      expect(await first(page)).toBe(await canvas(page, mode));
    }
  });

  test("without the script the stored mode is not there", async ({ page }) => {
    await open(page, "");
    await page.evaluate(() => localStorage.setItem("ds-mode", "dark"));
    await page.reload();
    expect(await first(page)).toBe(await canvas(page, "light"));
  });
});

// 1.0.x: no stylesheet matched `data-ds-theme`, so an app's own `:root` rule
// reached everything inside a ThemeScope and its portals.
test("a ThemeScope keeps the app's :root overrides", async ({ page }) => {
  await page.goto("/?case=scope-inherits");
  await page.addStyleTag({
    content: `:root {
      --ds-action-primary-bg: rgb(1, 2, 3);
      --ds-surface-raised: rgb(4, 5, 6);
    }`,
  });
  const button = page.getByTestId("scoped");
  // The resting colour: a pointer over the button shows the theme's hover fill.
  await page.mouse.move(600, 500);
  await expect(button).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(button).toHaveCSS("border-top-left-radius", "3px");
  await page.getByRole("combobox").press("Enter");
  await expect(page.locator('[data-slot="select-content"]')).toHaveCSS(
    "background-color",
    "rgb(4, 5, 6)",
  );
});

test.describe("an open Select keeps the mode of its scope", () => {
  for (const [name, mode] of [
    ["mode-dark", "dark"],
    ["mode-light-in-dark", "light"],
    ["mode-inherited", "dark"],
  ] as const)
    test(name, async ({ page }) => {
      await page.goto(`/?case=${name}`);
      // By keyboard: with the Mac's display off, a WebKit mouse click misses,
      // and what is under test is the open list.
      await page.getByRole("combobox").press("Enter");
      const list = page.locator('[data-slot="select-content"]');
      const { vars, dark } = themes.base!;
      const values = mode === "dark" ? { ...vars, ...dark.vars } : vars;
      await expect(list).toHaveCSS(
        "background-color",
        await computed(page, values["--ds-surface-raised"]!),
      );
      await expect(list).toHaveCSS("color-scheme", mode);
    });
});
