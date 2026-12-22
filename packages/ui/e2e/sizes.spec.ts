// Control sizes, density, corners, the hero role and prefers-contrast (S72).
import { expect, test, type Locator, type Page } from "@playwright/test";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;
const themes = ["base", "corporate", "nature", "quirky", "aurora"] as const;
const densities = ["compact", "comfortable", "spacious"] as const;

const height = async (locator: Locator) =>
  (await locator.boundingBox())!.height;

const setDensity = (page: Page, density: string) =>
  page.evaluate(
    (value) =>
      document.getElementById("frame")!.setAttribute("data-ds-density", value),
    density,
  );

test("every target is at least 24px in every theme, density and size", async ({
  page,
}) => {
  await page.goto("/?case=sizes");
  for (const density of densities) {
    await setDensity(page, density);
    for (const theme of themes) {
      const scope = page.getByTestId(`sizes-${theme}`);
      for (const target of await scope.locator("[data-target]").all()) {
        const id = await target.getAttribute("data-testid");
        const box = (await target.boundingBox())!;
        expect(box.height, `${id} ${density}`).toBeGreaterThanOrEqual(24);
        expect(box.width, `${id} ${density}`).toBeGreaterThanOrEqual(24);
      }
    }
  }
});

test("sizes grow from xs to xl and the three controls agree", async ({
  page,
}) => {
  await page.goto("/?case=sizes");
  for (const theme of themes) {
    const heights: number[] = [];
    for (const size of sizes) {
      const button = await height(page.getByTestId(`${theme}-button-${size}`));
      for (const part of ["input", "select"])
        expect(
          await height(page.getByTestId(`${theme}-${part}-${size}`)),
          `${theme} ${part} ${size}`,
        ).toBe(button);
      heights.push(button);
    }
    for (let i = 1; i < heights.length; i++)
      expect(heights[i], `${theme} ${sizes[i]}`).toBeGreaterThan(
        heights[i - 1]!,
      );
  }
});

test("density regions nest, and comfortable is today's default", async ({
  page,
}) => {
  await page.goto("/?case=density-nested");
  const md = (id: string) => height(page.getByTestId(id));
  expect(await md("outer")).toBe(40);
  expect(await md("compact")).toBe(35);
  expect(await md("back")).toBe(40);
  expect(await md("spacious")).toBe(45);
  expect(await md("compact-xs")).toBe(24);
});

test("an open Select keeps the density of its scope", async ({ page }) => {
  await page.goto("/?case=density-scope");
  const open = async (id: string) => {
    await page.getByTestId(id).press("Enter");
    const item = page.getByRole("option", { name: "A" });
    const value = await height(item);
    await page.keyboard.press("Escape");
    await expect(item).toBeHidden();
    return value;
  };
  expect(await open("scope-compact")).toBeLessThan(await open("scope-plain"));
  expect(await height(page.getByTestId("scope-compact"))).toBe(35);
});

test("an inner corner is the outer corner minus the padding", async ({
  page,
}) => {
  await page.goto("/?case=corners");
  // base: card radius 12px, gap-xs 8px.
  await expect(page.getByTestId("outer")).toHaveCSS("border-radius", "12px");
  await expect(page.getByTestId("inner")).toHaveCSS("border-radius", "4px");
  await expect(page.getByTestId("inner-flat")).toHaveCSS(
    "border-radius",
    "0px",
  );
  await expect(page.getByTestId("detail")).toHaveCSS("border-radius", "2px");
  await expect(page.getByTestId("overlay")).toHaveCSS("border-radius", "16px");
  await expect(page.getByTestId("feature")).toHaveCSS("border-radius", "24px");
});

test("the hero type role grows with its width, between two sizes", async ({
  page,
}) => {
  const size = async (width: number) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/?case=corners");
    return parseFloat(
      await page
        .getByTestId("hero")
        .evaluate((el) => getComputedStyle(el).fontSize),
    );
  };
  expect(await size(320)).toBe(48);
  const middle = await size(800);
  expect(middle).toBeGreaterThan(48);
  expect(middle).toBeLessThan(80);
  expect(await size(1280)).toBe(80);
});

const colour = (locator: Locator, property: string) =>
  locator.evaluate(
    (el, name) => getComputedStyle(el).getPropertyValue(name),
    property,
  );

for (const mode of ["light", "dark"] as const)
  test(`prefers-contrast: more raises muted text and borders (${mode})`, async ({
    page,
  }) => {
    // Borders transition; a value read on the way is neither colour.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const read = async (contrast: "more" | "no-preference") => {
      await page.emulateMedia({ contrast });
      // A load per preference: Playwright's Firefox does not restyle a page
      // that is already open.
      await page.goto("/?case=contrast");
      await page.evaluate(
        (value) => document.documentElement.setAttribute("data-ds-mode", value),
        mode,
      );
      const values: Record<string, string[]> = {};
      for (const tone of ["canvas", "inverse", "brand"])
        values[tone] = [
          await colour(page.getByTestId(`primary-${tone}`), "color"),
          await colour(page.getByTestId(`muted-${tone}`), "color"),
          await colour(page.getByTestId(`card-${tone}`), "border-top-color"),
        ];
      values.input = [
        await colour(page.getByTestId("cinput"), "color"),
        await colour(page.getByTestId("cinput"), "border-top-color"),
      ];
      return values;
    };

    const normal = await read("no-preference");
    const more = await read("more");

    for (const tone of ["canvas", "inverse", "brand"]) {
      const [primary, muted, border] = more[tone]!;
      expect(muted, tone).toBe(primary);
      expect(border, tone).toBe(primary);
      expect(border, tone).not.toBe(normal[tone]![2]);
    }
    expect(more.input![1]).toBe(more.input![0]);
    expect(more.input![1]).not.toBe(normal.input![1]);
  });
