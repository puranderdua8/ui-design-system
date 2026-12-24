// The style-only kind (spec 2.2): a page with no script at all.
import { expect, test } from "@playwright/test";

const style = (selector: string, property: string) =>
  [
    selector,
    (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name),
    property,
  ] as const;

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page }) => {
  await page.goto("/style.html");
});

// The README's line for an app that uses Tailwind.
test("an app can order the ds layer below its utilities", async ({ page }) => {
  const css = await (await page.request.get("/one/styles.css")).text();
  await page.setContent(
    `<style>@layer theme, base, ds, components, utilities;</style><style>${css}</style>` +
      `<style>@layer utilities { .pad { padding-left: 16px } }</style><ds-badge class="pad">x</ds-badge>`,
  );
  await expect(page.locator("ds-badge")).toHaveCSS("padding-left", "16px");
});

test("stack, text and badge are finished without script", async ({ page }) => {
  const read = (selector: string, property: string) => {
    const [s, fn, name] = style(selector, property);
    return page.locator(s).evaluate(fn, name);
  };
  expect(await read("#stack", "display")).toBe("flex");
  expect(await read("#stack", "flex-direction")).toBe("column");
  expect(await read("#stack", "row-gap")).not.toBe("normal");
  expect(await read("#body", "display")).toBe("block");
  expect(await read("#success", "background-color")).not.toBe(
    "rgba(0, 0, 0, 0)",
  );
  expect(await read("#neutral", "border-top-style")).toBe("solid");
  await expect(page.getByText("Not shown").first()).toBeHidden();
});

test("a wrapped heading stays a heading and takes the look", async ({
  page,
}) => {
  const heading = page.getByRole("heading", { level: 2, name: "Orders" });
  await expect(heading.first()).toBeVisible();
  const look = (el: Element) => {
    const s = getComputedStyle(el);
    return [s.fontSize, s.fontWeight, s.lineHeight, s.color, s.marginTop];
  };
  const host = await page.locator("#title").evaluate(look);
  expect(await heading.first().evaluate(look)).toEqual(host);
  expect(host[4]).toBe("0px");
});

const box = (el: Element) => el.getBoundingClientRect().toJSON() as DOMRect;

test("a badge is as wide as its words, in a column or a row", async ({
  page,
}) => {
  await page.locator("#stack").evaluate((stack) => {
    const badge = document.createElement("ds-badge");
    badge.textContent = "Alone";
    stack.append(badge);
  });
  const badge = page.getByText("Alone");
  const column = await page.locator("#stack").evaluate(box);
  expect((await badge.evaluate(box)).width).toBeLessThan(column.width / 2);
  await page.locator("#stack").evaluate((el: HTMLElement) => {
    el.style.flexDirection = "row";
  });
  expect((await badge.evaluate(box)).width).toBeLessThan(column.width / 2);
});

test("right to left, a start-aligned stack sits at the right", async ({
  page,
}) => {
  await page.locator("#stack").evaluate((el) => {
    el.setAttribute("dir", "rtl");
    el.setAttribute("align", "start");
  });
  const stack = await page.locator("#stack").evaluate(box);
  const title = await page.locator("#title").evaluate(box);
  expect(title.right).toBeCloseTo(stack.right, 0);
  expect(title.left).toBeGreaterThan(stack.left);
});

test("forced colours and print keep every badge's outline or fill", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active" });
  const badges = page.locator("main > ds-stack ds-badge");
  for (const badge of await badges.all()) {
    await expect(badge).toHaveCSS("border-top-style", "solid");
    await expect(badge).toHaveCSS("border-top-width", "1px");
  }
  await page.emulateMedia({ forcedColors: "none", media: "print" });
  await expect(page.locator("#success")).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(page.locator("#title")).toBeVisible();
});

test("compact density tightens a stack", async ({ page }) => {
  const gap = (selector: string) =>
    page
      .locator(selector)
      .evaluate((el) => parseFloat(getComputedStyle(el).rowGap));
  expect(await gap("#compact ds-stack")).toBeLessThan(
    await gap("ds-stack[gap='lg'] >> nth=0"),
  );
});
