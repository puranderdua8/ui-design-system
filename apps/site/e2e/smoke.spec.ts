import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { builderContent } from "../src/content/builder";
import { builderAxe } from "./axe";
import { tabKey } from "./keys";

const { home, steps } = builderContent;
const looks = steps.find((step) => step.id === "start")!.groups[0]!.choices;

const start = (page: Page) =>
  page.getByRole("main").getByRole("link", { name: home.start });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("has exactly one h1 and headings in order", async ({ page }) => {
  await expect(page.locator("h1")).toHaveCount(1);
  const levels = await page
    .locator("h1, h2, h3, h4, h5, h6")
    .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
  expect(levels[0]).toBe(1);
  levels.slice(1).forEach((level, i) => {
    // A heading may go deeper by one level at most; going back up is always fine.
    expect(level - levels[i]).toBeLessThanOrEqual(1);
  });
});

test("the one primary action is reachable by keyboard and opens the Builder", async ({
  page,
  browserName,
}) => {
  const cta = start(page);
  await expect(cta).toHaveAttribute("href", "/build/start");

  // The skip link and the header come first in the tab order.
  for (
    let i = 0;
    i < 10 && !(await cta.evaluate((el) => el === document.activeElement));
    i++
  ) {
    await page.keyboard.press(tabKey(browserName));
  }
  await expect(cta).toBeFocused();
  const ring = await cta.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: s.outlineWidth };
  });
  expect(ring.style).not.toBe("none");
  expect(parseFloat(ring.width)).toBeGreaterThan(0);

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/build\/start$/);
});

test("choosing a look restyles the example and nothing else", async ({
  page,
}) => {
  const demo = page.getByTestId("look-demo");
  const primary = demo.getByRole("button", { name: home.demo.button });
  // A choice made before hydration is lost.
  await expect(page.locator("main [data-hydrated=true]")).toBeVisible();
  await expect(primary).toHaveCSS("background-color", "rgb(89, 89, 89)");

  await page.getByRole("radio", { name: looks[2]!.name }).click();
  await expect(demo).toHaveAttribute("data-ds-theme", "nature");
  await expect(primary).toHaveCSS("background-color", "rgb(47, 116, 66)");
  await expect(
    demo.getByRole("heading", { name: home.demo.sampleTitle }),
  ).toHaveCSS("font-family", /Fraunces/i);
  await expect(start(page)).toHaveCSS("background-color", "rgb(89, 89, 89)");
  // The demo's choice is not the stored "Showing examples in" look.
  expect(
    await page.evaluate(() => window.localStorage.getItem("ds-theme")),
  ).not.toContain("nature");

  // With the example inside, Firefox crashes in axe, as on the Builder pages (axe.ts).
  const results = await builderAxe(page).analyze();
  expect(results.violations).toEqual([]);
});

test("the header leads to Build, Components and About", async ({ page }) => {
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link"),
  ).toHaveText(["Build", "Components", "About"]);
});

test("the page has banner, main and contentinfo landmarks", async ({
  page,
}) => {
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  // The footer sits outside <main>.
  await expect(page.locator("main footer")).toHaveCount(0);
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

test("200% zoom keeps content readable", async ({ page }) => {
  // Browser zoom at 200% on a 1280px window is a 640 CSS px viewport (WCAG 1.4.4 / 1.4.10).
  await page.setViewportSize({ width: 640, height: 360 });
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  await expect(page.locator("h1")).toBeInViewport();
  const bodyFont = await page
    .locator("main p")
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(bodyFont).toBeGreaterThanOrEqual(16);
  const clipped = await start(page).evaluate(
    (el) => el.scrollWidth > el.clientWidth,
  );
  expect(clipped).toBe(false);
});
