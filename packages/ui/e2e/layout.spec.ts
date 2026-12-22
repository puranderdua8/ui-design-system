import { expect, test, type Page } from "@playwright/test";
import { contrast } from "./colour";

// Rendered-layout tests: real Chromium measures boxes. The frame width is set
// by `w`, independent of the 1280px viewport, so these also prove the layouts
// follow their container and not the viewport.

type Rect = { x: number; y: number; width: number; height: number };

const open = async (page: Page, name: string, w?: number) => {
  await page.goto(`/?case=${name}${w ? `&w=${w}` : ""}`);
  await page.locator("#frame").waitFor();
};

// Open a Select by keyboard. With the Mac's display off, headless WebKit puts a
// mouse click far outside the window, so a click on the trigger never arrives.
const openSelect = (page: Page, testId: string) =>
  page.getByTestId(testId).press("Enter");

const rect = async (page: Page, testId: string): Promise<Rect> => {
  const box = await page.getByTestId(testId).first().boundingBox();
  if (!box) throw new Error(`no box for ${testId}`);
  return box;
};

/** Resolve a CSS length (e.g. `var(--ds-layout-gap-lg)`) to pixels. */
const px = (page: Page, length: string) =>
  page.evaluate((value) => {
    const el = document.createElement("div");
    el.style.width = value;
    el.style.position = "absolute";
    document.body.append(el);
    const width = el.getBoundingClientRect().width;
    el.remove();
    return width;
  }, length);

const noHorizontalOverflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );

const sideBySide = (a: Rect, b: Rect) =>
  b.x >= a.x + a.width - 1 && Math.abs(a.y - b.y) <= 1;
const stacked = (a: Rect, b: Rect) => b.y >= a.y + a.height - 1;

test.describe("Split", () => {
  test("1:1 columns are equal while they fit", async ({ page }) => {
    await open(page, "split-1-1", 800);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(sideBySide(a, b)).toBe(true);
    expect(Math.abs(a.width - b.width)).toBeLessThanOrEqual(1);
  });

  test("1:2 and 2:1 keep their ratio", async ({ page }) => {
    await open(page, "split-1-2", 900);
    let [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(sideBySide(a, b)).toBe(true);
    expect(Math.abs(b.width - 2 * a.width)).toBeLessThanOrEqual(2);

    await open(page, "split-2-1", 900);
    [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(sideBySide(a, b)).toBe(true);
    expect(Math.abs(a.width - 2 * b.width)).toBeLessThanOrEqual(2);
  });

  test("follows the container, not the viewport", async ({ page }) => {
    // The viewport is 1280px wide; only the frame is narrow.
    await open(page, "split-1-1", 420);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(stacked(a, b)).toBe(true);
    expect(a.width).toBeCloseTo(420, 0);
    expect(b.width).toBeCloseTo(420, 0);
  });

  test("switches at twice the item-min width plus the gap", async ({
    page,
  }) => {
    await open(page, "split-1-1", 800);
    const threshold =
      (await px(page, "var(--ds-layout-item-min-md)")) * 2 +
      (await px(page, "var(--ds-layout-gap-lg)"));
    await open(page, "split-1-1", Math.ceil(threshold) + 2);
    expect(sideBySide(await rect(page, "a"), await rect(page, "b"))).toBe(true);
    await open(page, "split-1-1", Math.floor(threshold) - 2);
    expect(stacked(await rect(page, "a"), await rect(page, "b"))).toBe(true);
  });

  test("1:2 stacks before the narrow column drops below its minimum", async ({
    page,
  }) => {
    // The wide column's minimum is twice item-min, so the row needs 3 x item-min + gap.
    await open(page, "split-1-2", 800);
    const need =
      (await px(page, "var(--ds-layout-item-min-md)")) * 3 +
      (await px(page, "var(--ds-layout-gap-lg)"));
    await open(page, "split-1-2", Math.ceil(need) + 2);
    expect(sideBySide(await rect(page, "a"), await rect(page, "b"))).toBe(true);
    await open(page, "split-1-2", Math.floor(need) - 2);
    expect(stacked(await rect(page, "a"), await rect(page, "b"))).toBe(true);
  });

  test("does not overflow a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, "split-1-2");
    expect(await noHorizontalOverflow(page)).toBe(true);
    expect(stacked(await rect(page, "a"), await rect(page, "b"))).toBe(true);
  });
});

test.describe("Sidebar", () => {
  test("aside has the sidebar width, content takes the rest", async ({
    page,
  }) => {
    await open(page, "sidebar-start", 900);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    const aside = await px(page, "var(--ds-layout-sidebar-width)");
    const gap = await px(page, "var(--ds-layout-gap-lg)");
    expect(sideBySide(a, b)).toBe(true);
    expect(Math.abs(a.width - aside)).toBeLessThanOrEqual(2);
    expect(Math.abs(b.width - (900 - aside - gap))).toBeLessThanOrEqual(2);
  });

  test("side=end puts the aside on the right", async ({ page }) => {
    await open(page, "sidebar-end", 900);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(b.x + b.width).toBeLessThanOrEqual(a.x + 1);
    expect(a.y).toBeCloseTo(b.y, 0);
  });

  test("content is never narrower than half the row", async ({ page }) => {
    await open(page, "sidebar-start", 900);
    const aside = await px(page, "var(--ds-layout-sidebar-width)");
    const gap = await px(page, "var(--ds-layout-gap-lg)");
    const w = Math.ceil((aside + gap) * 2) + 2; // just wide enough for a row
    await open(page, "sidebar-start", w);
    let [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(sideBySide(a, b)).toBe(true);
    expect(b.width).toBeGreaterThanOrEqual(w / 2 - 1);

    await open(page, "sidebar-start", w - 8);
    [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(stacked(a, b)).toBe(true);
  });

  test("follows the container, not the viewport", async ({ page }) => {
    await open(page, "sidebar-start", 420);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(stacked(a, b)).toBe(true);
    expect(a.width).toBeCloseTo(420, 0);
  });

  test("stacked, the aside is above the content for start and below it for end", async ({
    page,
  }) => {
    await open(page, "sidebar-start", 420);
    let [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(stacked(a, b)).toBe(true);
    await open(page, "sidebar-end", 420);
    [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(stacked(b, a)).toBe(true);
  });

  test("tab order matches the visual order on both sides (F10)", async ({
    page,
    browserName,
  }) => {
    // Safari on macOS only Tabs to buttons with Option+Tab (same as apps/site/e2e/keys.ts).
    const tabKey =
      browserName === "webkit" && process.platform === "darwin"
        ? "Alt+Tab"
        : "Tab";
    const order = async (name: string, w: number) => {
      await open(page, name, w);
      // Some browsers spend the first Tab on their own chrome, so press Tab
      // until both buttons have had focus and keep the order they got it in.
      const seen: string[] = [];
      for (let i = 0; i < 6 && seen.length < 2; i++) {
        await page.keyboard.press(tabKey);
        const id = await page.evaluate(() => document.activeElement?.id ?? "");
        if (id && !seen.includes(id)) seen.push(id);
      }
      return seen;
    };
    // Wide: start is aside then content, end is content then aside (left to right).
    expect(await order("sidebar-start-focus", 900)).toEqual(["a", "b"]);
    expect(await order("sidebar-end-focus", 900)).toEqual(["b", "a"]);
    // Narrow: start is aside above content, end is content above aside (top to bottom).
    expect(await order("sidebar-start-focus", 420)).toEqual(["a", "b"]);
    expect(await order("sidebar-end-focus", 420)).toEqual(["b", "a"]);
  });

  test("a long word in the content does not overflow", async ({ page }) => {
    for (const w of [320, 420, 900]) {
      await open(page, "sidebar-start", w);
      const frame = await rect(page, "a");
      expect(frame.x + frame.width).toBeLessThanOrEqual(w + 1);
      const b = await rect(page, "b");
      expect(b.x + b.width).toBeLessThanOrEqual(w + 1);
    }
  });
});

test.describe("Grid", () => {
  test("cols=3 follows the container width, not the viewport (F17)", async ({
    page,
  }) => {
    // The viewport stays 1280px wide; only the frame changes.
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, "grid-cols-3", 300);
    expect(stacked(await rect(page, "a"), await rect(page, "b"))).toBe(true);

    await open(page, "grid-cols-3", 500);
    let [a, b, c] = [
      await rect(page, "a"),
      await rect(page, "b"),
      await rect(page, "c"),
    ];
    expect(sideBySide(a, b)).toBe(true); // two columns: c wraps
    expect(stacked(a, c)).toBe(true);

    await open(page, "grid-cols-3", 900);
    [a, b, c] = [
      await rect(page, "a"),
      await rect(page, "b"),
      await rect(page, "c"),
    ];
    expect(sideBySide(a, b) && sideBySide(b, c)).toBe(true);
  });

  test("a small phone viewport with a wide frame still gets the wide layout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await open(page, "grid-cols-3", 900);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    expect(sideBySide(a, b)).toBe(true);
  });

  test("cols fills a Cluster and a centred Stack instead of collapsing to zero (R07)", async ({
    page,
  }) => {
    for (const name of ["grid-in-cluster", "grid-in-stack-centre"]) {
      await open(page, name, 800);
      const outer = await rect(page, "outer");
      const [a, b] = [await rect(page, "a"), await rect(page, "b")];
      expect(outer.width, name).toBeGreaterThan(700);
      expect(a.width, name).toBeGreaterThan(100);
      expect(b.width, name).toBeGreaterThan(100);
      expect(sideBySide(a, b), name).toBe(true);
    }
  });

  test("className reaches the element that is the flex item (R07)", async ({
    page,
  }) => {
    await open(page, "grid-in-stack-start-capped", 800);
    const max = await px(page, "var(--ds-layout-container-sm)");
    const outer = await rect(page, "outer");
    expect(max).toBeLessThan(800);
    expect(outer.width).toBeLessThanOrEqual(max + 1);
    expect(outer.width).toBeGreaterThan(100);
  });

  test("minItemWidth fits as many columns as the container allows", async ({
    page,
  }) => {
    await open(page, "grid-fit-md", 800);
    const min = await px(page, "var(--ds-layout-item-min-md)");
    const columns = async (w: number) => {
      await open(page, "grid-fit-md", w);
      const xs = await page
        .locator("[data-testid]")
        .evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().x)),
        );
      return new Set(xs).size;
    };
    expect(await columns(Math.floor(min * 2) + 40)).toBe(2);
    expect(await columns(Math.floor(min * 3) + 60)).toBe(3);
    expect(await columns(Math.floor(min) - 20)).toBe(1);
  });
});

test.describe("Container, Stack, Cluster, Section", () => {
  test("Container caps at its token width and is centred", async ({ page }) => {
    await open(page, "container-sm", 1200);
    const el = await rect(page, "container");
    const max = await px(page, "var(--ds-layout-container-sm)");
    expect(el.width).toBeCloseTo(max, 0);
    expect(el.x).toBeCloseTo((1200 - max) / 2, 0);
  });

  test("Container fills a narrower parent and keeps the gutter", async ({
    page,
  }) => {
    await open(page, "container-sm", 300);
    const el = await rect(page, "container");
    const a = await rect(page, "a");
    const gutter = await px(page, "var(--ds-layout-gutter)");
    expect(el.width).toBeCloseTo(300, 0);
    expect(a.x - el.x).toBeCloseTo(gutter, 0);
  });

  test("Stack separates children by the gap token", async ({ page }) => {
    await open(page, "stack", 400);
    const [a, b] = [await rect(page, "a"), await rect(page, "b")];
    const gap = await px(page, "var(--ds-layout-gap-lg)");
    expect(b.y - (a.y + a.height)).toBeCloseTo(gap, 0);
  });

  test("Cluster wraps instead of overflowing", async ({ page }) => {
    await open(page, "cluster", 110);
    const rects = [
      await rect(page, "a"),
      await rect(page, "b"),
      await rect(page, "c"),
    ];
    expect(new Set(rects.map((r) => Math.round(r.y))).size).toBeGreaterThan(1);
    await open(page, "cluster", 600);
    const row = [
      await rect(page, "a"),
      await rect(page, "b"),
      await rect(page, "c"),
    ];
    expect(new Set(row.map((r) => Math.round(r.y))).size).toBe(1);
  });

  test("Section applies its tone and padding tokens", async ({ page }) => {
    await open(page, "section", 600);
    const inverse = page.getByTestId("inverse");
    const style = await inverse.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        bg: s.backgroundColor,
        paddingTop: s.paddingTop,
        color: s.color,
      };
    });
    const token = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--ds-surface-inverse)";
      probe.style.color = "var(--ds-text-inverse)";
      document.body.append(probe);
      const s = getComputedStyle(probe);
      const out = { bg: s.backgroundColor, color: s.color };
      probe.remove();
      return out;
    });
    expect(style.bg).toBe(token.bg);
    expect(style.color).toBe(token.color);
    expect(parseFloat(style.paddingTop)).toBeCloseTo(
      await px(page, "var(--ds-layout-section-padding-lg)"),
      0,
    );
    const canvas = await page
      .getByTestId("canvas")
      .evaluate((el) => getComputedStyle(el).paddingTop);
    expect(parseFloat(canvas)).toBeCloseTo(
      await px(page, "var(--ds-layout-section-padding-sm)"),
      0,
    );
  });
});

test.describe("surface tones (F02)", () => {
  for (const tone of ["canvas", "subtle", "inverse", "brand"]) {
    test(`inside ${tone}, text, link, focus ring and actions meet their minimums`, async ({
      page,
    }) => {
      await open(page, "tones", 600);
      const style = (id: string, prop: string) =>
        page
          .getByTestId(`${id}-${tone}`)
          .evaluate(
            (el, p) =>
              getComputedStyle(el)[p as keyof CSSStyleDeclaration] as string,
            prop,
          );
      const surface = await style("tone", "backgroundColor");
      const min = { text: 4.5, ui: 3 };

      // Text roles on the surface (4.5:1).
      for (const id of ["text", "muted", "link"])
        expect(
          contrast(await style(id, "color"), surface),
          `${id} on ${tone}`,
        ).toBeGreaterThanOrEqual(min.text);

      // The keyboard focus ring (3:1) on the surface, for a link and a button.
      for (const id of ["link", "primary", "secondary"]) {
        await page.getByTestId(`${id}-${tone}`).focus();
        expect(await style(id, "outlineStyle"), `${id} outline`).toBe("solid");
        expect(
          contrast(await style(id, "outlineColor"), surface),
          `focus ring on ${id} in ${tone}`,
        ).toBeGreaterThanOrEqual(min.ui);
      }

      // Primary action: its fill is visible on the surface and its label is legible.
      const primaryBg = await style("primary", "backgroundColor");
      expect(contrast(primaryBg, surface)).toBeGreaterThanOrEqual(min.ui);
      expect(
        contrast(await style("primary", "color"), primaryBg),
      ).toBeGreaterThanOrEqual(min.text);

      // Secondary action: outline visible on the surface, label legible on its fill.
      expect(
        contrast(await style("secondary", "borderTopColor"), surface),
      ).toBeGreaterThanOrEqual(min.ui);
      expect(
        contrast(
          await style("secondary", "color"),
          await style("secondary", "backgroundColor"),
        ),
      ).toBeGreaterThanOrEqual(min.text);

      // Control boundary (Checkbox) on the surface.
      expect(
        contrast(await style("check", "borderTopColor"), surface),
      ).toBeGreaterThanOrEqual(min.ui);
    });
  }

  for (const outer of ["inverse", "brand", "gradient"]) {
    for (const tone of ["canvas", "subtle"]) {
      test(`a ${tone} section inside ${outer} uses the base roles`, async ({
        page,
      }) => {
        await open(page, "nested-tones", 600);
        const read = (id: string, on: string, prop: string) =>
          page
            .getByTestId(`${id}-${tone}-${on}`)
            .evaluate(
              (node, p) =>
                getComputedStyle(node)[
                  p as keyof CSSStyleDeclaration
                ] as string,
              prop,
            );
        // The same section inside canvas is the reference.
        for (const id of ["ntext", "nmuted", "nlink", "nbutton"])
          for (const prop of ["color", "backgroundColor"])
            expect(await read(id, outer, prop), `${id} ${prop}`).toBe(
              await read(id, "canvas", prop),
            );
      });
    }
  }

  // M24-01: an app that re-coloured 1.0.x by overriding these roles, on the page
  // or on a theme scope, keeps its fields. The input.* roles follow them.
  for (const [where, selector] of [
    ["the page", "html"],
    ["a theme scope with a 1.0.x map", "#frame"],
  ] as const)
    test(`role overrides on ${where} reach the fields`, async ({ page }) => {
      await open(page, "field-tones", 600);
      await page.addStyleTag({ content: "* { transition: none !important }" });
      await page.evaluate((target) => {
        const element = document.querySelector<HTMLElement>(target)!;
        if (target !== "html") element.setAttribute("data-ds-theme", "custom");
        for (const [name, value] of [
          ["--ds-on-raised-text-primary", "rgb(1, 2, 3)"],
          ["--ds-on-raised-text-muted", "rgb(4, 5, 6)"],
          ["--ds-on-raised-action-primary-bg", "rgb(7, 8, 9)"],
          ["--ds-on-raised-action-primary-fg", "rgb(10, 11, 12)"],
        ])
          element.style.setProperty(name!, value!);
      }, selector);
      await expect(page.getByTestId("finput-canvas")).toHaveCSS(
        "color",
        "rgb(1, 2, 3)",
      );
      await expect(page.getByTestId("fdot-canvas")).toHaveCSS(
        "color",
        "rgb(7, 8, 9)",
      );
      await expect(
        page
          .getByTestId("fcard-canvas")
          .locator("[data-slot=radio-card-description]"),
      ).toHaveCSS("color", "rgb(4, 5, 6)");
    });

  // B06: text typed into a field was white on white inside an inverse or brand tone.
  for (const [mode, tone] of ["light", "dark"].flatMap((m) =>
    ["canvas", "inverse", "brand", "gradient"].map((t) => [m, t] as const),
  )) {
    test(`inside ${tone} in ${mode}, every field reads on its own fill`, async ({
      page,
    }) => {
      await open(page, "field-tones", 600);
      await page.evaluate(
        (value) => document.documentElement.setAttribute("data-ds-mode", value),
        mode,
      );
      // Colours change through a transition; read them once they have landed.
      await page.addStyleTag({ content: "* { transition: none !important }" });
      const style = (id: string, prop: string, inner?: string) => {
        const el = page.getByTestId(`${id}-${tone}`);
        return (inner ? el.locator(inner) : el).evaluate(
          (node, p) =>
            getComputedStyle(node)[p as keyof CSSStyleDeclaration] as string,
          prop,
        );
      };
      const text = 4.5;
      const ui = 3;

      // Typed text, the chosen option and the unpressed item sit on the white fill.
      for (const id of ["finput", "fselect", "ftoggle-off"]) {
        const fill = await style(id, "backgroundColor");
        expect(
          contrast(await style(id, "color"), fill),
          `${id} text on its fill in ${tone}`,
        ).toBeGreaterThanOrEqual(text);
      }

      // A pressed item is tone-coloured: its label reads on its own fill.
      const pressed = await style("ftoggle-on", "backgroundColor");
      expect(
        contrast(await style("ftoggle-on", "color"), pressed),
        `pressed item in ${tone}`,
      ).toBeGreaterThanOrEqual(text);

      // Radio card: label, description and the selected border read on the card.
      const card = await style("fcard", "backgroundColor");
      expect(
        contrast(
          await style("fcard", "color", "[data-slot=radio-card-label]"),
          card,
        ),
        `card label in ${tone}`,
      ).toBeGreaterThanOrEqual(text);
      expect(
        contrast(
          await style("fcard", "color", "[data-slot=radio-card-description]"),
          card,
        ),
        `card description in ${tone}`,
      ).toBeGreaterThanOrEqual(text);
      expect(
        contrast(await style("fcard", "borderTopColor"), card),
        `selected card border in ${tone}`,
      ).toBeGreaterThanOrEqual(ui);

      // A Text the app puts inside a card reads on the card, not on the tone.
      expect(
        contrast(await style("fmedia", "color"), card),
        `app content in a card in ${tone}`,
      ).toBeGreaterThanOrEqual(text);

      // The radio dot and the checked radio border read on the field's fill.
      const dotFill = await style("fdot", "backgroundColor");
      expect(
        contrast(await style("fdot", "color"), dotFill),
        `radio dot in ${tone}`,
      ).toBeGreaterThanOrEqual(ui);
      expect(
        contrast(await style("fdot", "borderTopColor"), dotFill),
        `radio border in ${tone}`,
      ).toBeGreaterThanOrEqual(ui);

      // The Checkbox was not changed: its checked mark still reads on its fill.
      const check = await style("fcheck", "backgroundColor");
      expect(
        contrast(await style("fcheck", "color"), check),
        `checked box in ${tone}`,
      ).toBeGreaterThanOrEqual(text);
    });
  }

  test("the state layer is the content colour at each state's strength", async ({
    page,
    browserName,
  }) => {
    await open(page, "state-layer", 600);
    const layer = (id: string) =>
      page.getByTestId(id).evaluate((node) => {
        const image = getComputedStyle(node).backgroundImage;
        // The alpha of the mixed colour; browsers write it in different forms.
        const alpha = /(?:\/|rgba\([^)]*,)\s*([\d.]+)\)/.exec(image)?.[1];
        return alpha ? Number(Number(alpha).toFixed(2)) : image;
      });

    expect(await layer("layer")).toBe("none");
    await page.getByTestId("layer").hover();
    expect(await layer("layer")).toBe(0.08);
    await page.mouse.down();
    expect(await layer("layer")).toBe(0.1);
    await page.mouse.up();
    await page.mouse.move(0, 0);

    await page.getByTestId("before").focus();
    // Safari reaches buttons with Option+Tab unless the system setting is on.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    expect(await layer("layer")).toBe(0.1);
    expect(await layer("dragged")).toBe(0.16);

    await page.getByTestId("off").hover({ force: true });
    expect(await layer("off")).toBe("none");
  });

  test("a tone changes the roles, not only the surface", async ({ page }) => {
    await open(page, "tones", 600);
    const linkColour = (tone: string) =>
      page
        .getByTestId(`link-${tone}`)
        .evaluate((el) => getComputedStyle(el).color);
    const canvas = await linkColour("canvas");
    expect(await linkColour("subtle")).toBe(canvas);
    expect(await linkColour("inverse")).not.toBe(canvas);
    expect(await linkColour("brand")).not.toBe(canvas);
  });
});

test.describe("Card (S26)", () => {
  const style = (page: Page, id: string, prop: string) =>
    page
      .getByTestId(id)
      .evaluate(
        (el, p) =>
          getComputedStyle(el)[p as keyof CSSStyleDeclaration] as string,
        prop,
      );

  for (const tone of ["canvas", "subtle", "inverse", "brand"]) {
    test(`a raised Card inside ${tone} keeps the base roles: text, link, actions and focus ring read on its surface`, async ({
      page,
    }) => {
      await open(page, "card-tones", 900);
      const id = (name: string) => `${name}-raised-${tone}`;
      const surface = await style(page, id("card"), "backgroundColor");
      const section = await style(page, `ctone-${tone}`, "backgroundColor");
      // The card paints surface.raised (white in Base), whatever the Section is.
      expect(surface).toBe(
        await style(page, "card-raised-canvas", "backgroundColor"),
      );
      if (tone === "inverse" || tone === "brand")
        expect(surface).not.toBe(section);

      for (const name of ["ctitle", "ctext", "cmuted", "clink"])
        expect(
          contrast(await style(page, id(name), "color"), surface),
          `${name} on a raised card in ${tone}`,
        ).toBeGreaterThanOrEqual(4.5);

      for (const name of ["clink", "cprimary", "csecondary"]) {
        await page.getByTestId(id(name)).focus();
        expect(await style(page, id(name), "outlineStyle")).toBe("solid");
        expect(
          contrast(await style(page, id(name), "outlineColor"), surface),
          `focus ring on ${name} in a raised card in ${tone}`,
        ).toBeGreaterThanOrEqual(3);
      }

      const primary = await style(page, id("cprimary"), "backgroundColor");
      expect(contrast(primary, surface)).toBeGreaterThanOrEqual(3);
      expect(
        contrast(await style(page, id("cprimary"), "color"), primary),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(
          await style(page, id("csecondary"), "borderTopColor"),
          surface,
        ),
      ).toBeGreaterThanOrEqual(3);
    });
  }

  test("a raised Card gives the same link colour in every tone; an outline Card follows its tone", async ({
    page,
  }) => {
    await open(page, "card-tones", 900);
    const link = (v: string, t: string) =>
      style(page, `clink-${v}-${t}`, "color");
    const base = await link("raised", "canvas");
    for (const t of ["subtle", "inverse", "brand"])
      expect(await link("raised", t), `raised in ${t}`).toBe(base);
    expect(await link("outline", "inverse")).not.toBe(base);
    expect(await link("outline", "brand")).not.toBe(base);
    // The outline card on a dark tone still reads on that tone's surface.
    for (const t of ["inverse", "brand"])
      expect(
        contrast(
          await style(page, `ctext-outline-${t}`, "color"),
          await style(page, `ctone-${t}`, "backgroundColor"),
        ),
        `outline card text on ${t}`,
      ).toBeGreaterThanOrEqual(4.5);
  });

  test("raised has an elevation and the card radius; outline has a border", async ({
    page,
  }) => {
    await open(page, "card-tones", 900);
    expect(await style(page, "card-raised-canvas", "boxShadow")).not.toBe(
      "none",
    );
    expect(await style(page, "card-outline-canvas", "boxShadow")).toBe("none");
    expect(
      parseFloat(await style(page, "card-raised-canvas", "borderTopWidth")),
    ).toBeGreaterThan(0);
    expect(
      parseFloat(
        await style(page, "card-raised-canvas", "borderTopLeftRadius"),
      ),
    ).toBeGreaterThan(0);
  });

  test("a Card follows its container: no horizontal overflow at 320px", async ({
    page,
  }) => {
    await open(page, "card-tones", 320);
    expect(await noHorizontalOverflow(page)).toBe(true);
  });
});

test.describe("Tabs (S26)", () => {
  const style = (page: Page, id: string, prop: string) =>
    page
      .getByTestId(id)
      .evaluate(
        (el, p) =>
          getComputedStyle(el)[p as keyof CSSStyleDeclaration] as string,
        prop,
      );

  test("triggers are at least 24px high and the list has no overflow at 320px", async ({
    page,
  }) => {
    await open(page, "tabs", 320);
    for (const t of ["canvas", "inverse"])
      for (const n of ["one", "two", "three"])
        expect(
          (await rect(page, `tab-${n}-${t}`)).height,
          `tab ${n} on ${t}`,
        ).toBeGreaterThanOrEqual(24);
    expect(await noHorizontalOverflow(page)).toBe(true);
  });

  for (const tone of ["canvas", "inverse"]) {
    test(`on ${tone}: labels, active marker and focus ring meet their minimums`, async ({
      page,
    }) => {
      await open(page, "tabs", 600);
      const surface = await style(page, `ttone-${tone}`, "backgroundColor");
      // Inactive label (text.muted) and active label (text.primary): 4.5:1.
      for (const n of ["one", "two"])
        expect(
          contrast(await style(page, `tab-${n}-${tone}`, "color"), surface),
          `label ${n} on ${tone}`,
        ).toBeGreaterThanOrEqual(4.5);
      // Active marker (border.control, the ::after bar): 3:1 and visible.
      const marker = await page
        .getByTestId(`tab-one-${tone}`)
        .evaluate((el) => {
          const s = getComputedStyle(el, "::after");
          return { bg: s.backgroundColor, opacity: s.opacity };
        });
      expect(Number(marker.opacity)).toBe(1);
      expect(contrast(marker.bg, surface)).toBeGreaterThanOrEqual(3);
      const inactive = await page
        .getByTestId(`tab-two-${tone}`)
        .evaluate((el) => getComputedStyle(el, "::after").opacity);
      expect(Number(inactive)).toBe(0);
      // Keyboard focus ring: 3:1.
      await page.getByTestId(`tab-one-${tone}`).focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await page.getByTestId(`tab-one-${tone}`).focus();
      await expect(page.getByTestId(`tab-one-${tone}`)).toHaveCSS(
        "outline-style",
        "solid",
      );
      await expect
        .poll(async () =>
          contrast(
            await style(page, `tab-one-${tone}`, "outlineColor"),
            surface,
          ),
        )
        .toBeGreaterThanOrEqual(3);
    });
  }

  test("arrow keys, Home and End move focus and selection in a real browser", async ({
    page,
  }) => {
    await open(page, "tabs", 600);
    // Radix moves focus on a timer after the key, so wait for it (auto-retry).
    const focused = (n: string) =>
      expect(page.getByTestId(`tab-${n}-canvas`)).toBeFocused();
    await page.getByTestId("tab-one-canvas").focus();
    await page.keyboard.press("ArrowRight");
    await focused("two");
    await expect(page.getByText("Second panel")).toBeVisible();
    await page.keyboard.press("End");
    await focused("three");
    await page.keyboard.press("ArrowRight");
    await focused("one");
    await page.keyboard.press("ArrowLeft");
    await focused("three");
    await page.keyboard.press("Home");
    await focused("one");
    await expect(page.getByText("First panel").first()).toBeVisible();
  });

  test("a vertical list stacks its triggers and uses Up and Down", async ({
    page,
  }) => {
    await open(page, "tabs-vertical", 600);
    const one = await rect(page, "vtab-one");
    const two = await rect(page, "vtab-two");
    expect(stacked(one, two)).toBe(true);
    await page.getByTestId("vtab-one").focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByTestId("vtab-two")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("vtab-two")).toBeFocused();
  });
});

test.describe("Banner (S27)", () => {
  const style = (page: Page, id: string, prop: string) =>
    page
      .getByTestId(id)
      .evaluate(
        (el, p) =>
          getComputedStyle(el)[p as keyof CSSStyleDeclaration] as string,
        prop,
      );

  test("screen is at least the viewport tall and tall is 75% of it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page, "banner-heights");
    expect((await rect(page, "banner-screen")).height).toBeCloseTo(800, 0);
    expect((await rect(page, "banner-tall")).height).toBeCloseTo(600, 0);
  });

  test("grows with its content instead of clipping it at 200% text size", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 200 });
    await open(page, "banner-tones");
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    for (const t of ["canvas", "gradient"]) {
      const banner = await rect(page, `banner-${t}`);
      const last = await rect(page, `bsecondary-${t}`);
      expect(last.y + last.height).toBeLessThanOrEqual(
        banner.y + banner.height + 1,
      );
    }
    expect(await noHorizontalOverflow(page)).toBe(true);
  });

  const hexToRgb = (hex: string) => {
    const h = hex.trim().replace("#", "");
    const n = parseInt(h, 16);
    return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
  };

  for (const tone of ["canvas", "brand", "inverse", "gradient"]) {
    test(`on ${tone}: text, link, focus ring and actions meet their minimums`, async ({
      page,
    }) => {
      await open(page, "banner-tones", 900);
      const get = (id: string, prop: string) =>
        style(page, `${id}-${tone}`, prop);
      const surface = await style(page, `banner-${tone}`, "backgroundColor");
      // A gradient has two stops; every role is checked on both.
      const surfaces = [surface];
      if (tone === "gradient") {
        const image = await style(page, `banner-${tone}`, "backgroundImage");
        expect(image).toContain("linear-gradient");
        surfaces.push(
          hexToRgb(
            await page
              .getByTestId(`banner-${tone}`)
              .evaluate((el) =>
                getComputedStyle(el).getPropertyValue(
                  "--ds-surface-gradient-end",
                ),
              ),
          ),
        );
      }
      for (const bg of surfaces) {
        for (const id of ["btext", "bmuted", "blink"])
          expect(
            contrast(await get(id, "color"), bg),
            `${id} on ${tone}`,
          ).toBeGreaterThanOrEqual(4.5);
        for (const id of ["blink", "bprimary", "bsecondary"]) {
          await page.getByTestId(`${id}-${tone}`).focus();
          expect(await get(id, "outlineStyle")).toBe("solid");
          expect(
            contrast(await get(id, "outlineColor"), bg),
            `focus ring on ${id} in ${tone}`,
          ).toBeGreaterThanOrEqual(3);
        }
        expect(
          contrast(await get("bprimary", "backgroundColor"), bg),
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(await get("bsecondary", "borderTopColor"), bg),
        ).toBeGreaterThanOrEqual(3);
      }
    });
  }

  for (const [strength, min] of [
    ["strong", 7],
    ["medium", 4.5],
  ] as const) {
    test(`a ${strength} scrim keeps text at ${min}:1 over a white image`, async ({
      page,
    }) => {
      await open(page, "banner-media", 900);
      const scrim = page
        .getByTestId(`banner-${strength}`)
        .locator('[data-slot="banner-scrim"]');
      const { rgba, opacity } = await scrim.evaluate((el) => {
        const s = getComputedStyle(el);
        return { rgba: s.backgroundColor, opacity: Number(s.opacity) };
      });
      const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(
        rgba,
      );
      if (!m) throw new Error(`unexpected scrim colour: ${rgba}`);
      const alpha = Number(m[4] ?? 1) * opacity;
      const over = [m[1], m[2], m[3]]
        .map((c) => Math.round(Number(c) * alpha + 255 * (1 - alpha)))
        .join(", ");
      expect(
        contrast(
          await style(page, `mtext-${strength}`, "color"),
          `rgb(${over})`,
        ),
      ).toBeGreaterThanOrEqual(min);
    });
  }

  test("media covers the band", async ({ page }) => {
    await open(page, "banner-media", 900);
    const band = await rect(page, "banner-strong");
    const img = await page
      .getByTestId("banner-strong")
      .locator("img")
      .boundingBox();
    expect(img?.width).toBeCloseTo(band.width, 0);
    expect(img?.height).toBeCloseTo(band.height, 0);
    expect(
      await page
        .getByTestId("banner-strong")
        .locator("img")
        .evaluate((el) => getComputedStyle(el).objectFit),
    ).toBe("cover");
  });

  test("video: a pause button shows normally, and only the poster under reduced motion", async ({
    page,
  }) => {
    await open(page, "banner-video", 900);
    const button = page.getByRole("button", { name: /(pause|play) video/i });
    await expect(button).toBeVisible();
    expect((await button.boundingBox())?.height).toBeGreaterThanOrEqual(24);
    await expect(page.locator("video")).toHaveCount(1);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("video")).toHaveCount(0);
    await expect(button).toHaveCount(0);
    await expect(page.locator('[data-slot="banner-video"] img')).toBeVisible();
  });

  test("video far below the fold requests nothing until it is scrolled into view (R31)", async ({
    page,
  }) => {
    const requested: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("missing.mp4")) requested.push(request.url());
    });
    await open(page, "banner-video-far", 900);
    await expect(page.locator("video")).toHaveCount(1);
    await expect(page.locator("video")).toHaveAttribute("preload", "none");
    // Give a wrongly eager video time to ask for its file.
    await page.waitForTimeout(500);
    expect(requested).toHaveLength(0);

    await page.getByTestId("banner-video").scrollIntoViewIfNeeded();
    await expect.poll(() => requested.length).toBeGreaterThan(0);
  });
});

test.describe("target size (F12)", () => {
  test("Checkbox and RadioGroupItem have a pointer target of at least control.target-min", async ({
    page,
  }) => {
    await open(page, "targets");
    const min = await px(page, "var(--ds-control-target-min)");
    expect(min).toBeGreaterThanOrEqual(24);
    for (const id of ["check", "radio"]) {
      const el = page.getByTestId(id);
      const visual = await rect(page, id);
      expect(visual.width).toBeLessThan(min); // the visual stays small
      const after = await el.evaluate((node) => {
        const s = getComputedStyle(node, "::after");
        return { w: parseFloat(s.width), h: parseFloat(s.height) };
      });
      expect(after.w, `${id} hit width`).toBeGreaterThanOrEqual(min - 0.5);
      expect(after.h, `${id} hit height`).toBeGreaterThanOrEqual(min - 0.5);

      // A point just outside the 16px box but inside the 24px target reaches the control.
      const cx = visual.x + visual.width / 2;
      const cy = visual.y + visual.height / 2;
      const inset = (min - visual.width) / 2 - 1;
      for (const [dx, dy] of [
        [visual.width / 2 + inset, 0],
        [-(visual.width / 2 + inset), 0],
        [0, visual.height / 2 + inset],
        [0, -(visual.height / 2 + inset)],
      ] as const) {
        const hit = await page.evaluate(
          ([x, y]) =>
            document.elementFromPoint(x!, y!)?.getAttribute("data-testid"),
          [cx + dx, cy + dy] as const,
        );
        expect(hit, `${id} at ${dx},${dy}`).toBe(id);
      }
    }
  });
});

test.describe("overlays, direction and forced colours (H15)", () => {
  test("R22: a Select list opened inside a clipping, transformed ancestor is fully visible and clickable", async ({
    page,
  }) => {
    await open(page, "select-clip");
    await openSelect(page, "trigger");
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();

    // Not inside the clip box, and carrying the scope it was opened from.
    expect(
      await list.evaluate((el) => el.closest("[data-testid=clip]") === null),
    ).toBe(true);
    await expect(list).toHaveAttribute("data-ds-theme", "nature");
    await expect(list).toHaveCSS("background-color", "rgb(10, 20, 30)");

    // The last option sits below the 120px clip box; it must be the element at
    // its own centre, so a click reaches it.
    const last = page.getByTestId("opt-h");
    const box = await last.boundingBox();
    if (!box) throw new Error("no box for the last option");
    expect(box.y + box.height).toBeGreaterThan(
      (await rect(page, "clip")).y + 120,
    );
    const hit = await page.evaluate(
      ([x, y]) =>
        document
          .elementFromPoint(x!, y!)
          ?.closest("[data-testid]")
          ?.getAttribute("data-testid"),
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    expect(hit).toBe("opt-h");
    await page.keyboard.press("End");
    await expect(last).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("trigger")).toContainText("Option h");
  });

  test("R18: under an RTL scope the tab row runs right to left and the arrow keys follow it", async ({
    page,
  }) => {
    await open(page, "rtl-tabs", 600);
    const [one, two, three] = await Promise.all(
      ["rtab-one", "rtab-two", "rtab-three"].map((id) => rect(page, id)),
    );
    expect(one!.x).toBeGreaterThan(two!.x);
    expect(two!.x).toBeGreaterThan(three!.x);

    // `toBeFocused` waits: Radix moves focus on the next tick, so reading
    // document.activeElement right after the key would race.
    await page.getByTestId("rtab-one").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByTestId("rtab-two")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByTestId("rtab-three")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("rtab-two")).toBeFocused();
    await expect(page.getByTestId("rtab-two")).toHaveAttribute(
      "data-state",
      "active",
    );
  });

  test("R18: a RadioGroup under an RTL scope moves with ArrowLeft to the next item", async ({
    page,
  }) => {
    await open(page, "rtl-tabs", 600);
    await expect(
      page.getByTestId("rradio-a").locator("xpath=ancestor::*[@dir][1]"),
    ).toHaveAttribute("dir", "rtl");
    await page.getByTestId("rradio-a").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByTestId("rradio-b")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("rradio-a")).toBeFocused();
  });

  test.describe("forced colours", () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" });
    });

    const css = (page: Page, id: string, prop: string, pseudo?: string) =>
      page
        .getByTestId(id)
        .evaluate(
          (el, [p, ps]) =>
            getComputedStyle(el, ps || null)[
              p as keyof CSSStyleDeclaration
            ] as string,
          [prop, pseudo ?? ""] as const,
        );

    test("R19: the active tab is marked by a border, which forced colours keep", async ({
      page,
    }) => {
      await open(page, "states", 600);
      expect(await css(page, "stab-one", "borderTopWidth", "::after")).toBe(
        "2px",
      );
      const marker = await css(page, "stab-one", "borderTopColor", "::after");
      const canvas = await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      );
      expect(marker).not.toBe(canvas);
      // The inactive tab's bar stays hidden.
      expect(Number(await css(page, "stab-two", "opacity", "::after"))).toBe(0);
    });

    test("R19: a checked Checkbox and a checked Radio draw an indicator that differs from their fill", async ({
      page,
    }) => {
      await open(page, "states", 600);
      for (const id of ["check-on", "radio-on"]) {
        const result = await page.getByTestId(id).evaluate((root) => {
          const icon = root.querySelector("svg");
          return {
            hasIcon: icon !== null,
            iconColor: icon ? getComputedStyle(icon).color : "",
            fill: getComputedStyle(root).backgroundColor,
          };
        });
        expect(result.hasIcon, `${id} icon`).toBe(true);
        expect(result.iconColor, `${id} icon colour`).not.toBe(result.fill);
      }
      for (const id of ["check-off", "radio-off"])
        expect(
          await page.getByTestId(id).evaluate((el) => el.querySelector("svg")),
          `${id} has no indicator`,
        ).toBeNull();
    });

    test("R19: the highlighted Select option has an outline and the selected one a visible check", async ({
      page,
    }) => {
      await open(page, "states", 600);
      await openSelect(page, "state-trigger");
      await expect(page.getByTestId("sopt-b")).toHaveAttribute(
        "data-highlighted",
        "",
      );
      await expect(page.getByTestId("sopt-b")).toHaveCSS(
        "outline-style",
        "solid",
      );
      await expect(page.getByTestId("sopt-b")).toHaveCSS(
        "outline-width",
        "2px",
      );
      await expect(page.getByTestId("sopt-a")).toHaveCSS(
        "outline-style",
        "none",
      );
      const check = await page.getByTestId("sopt-b").evaluate((el) => {
        const icon = el.querySelector("[data-slot=select-item-indicator] svg");
        return icon && getComputedStyle(icon).color;
      });
      expect(check).not.toBeNull();
    });

    test("R19: a disabled control reads differently from an enabled one", async ({
      page,
    }) => {
      await open(page, "states", 600);
      for (const [off, on] of [
        ["stab-off", "stab-two"],
        ["check-disabled", "check-off"],
      ] as const)
        expect(await css(page, off, "color"), `${off} vs ${on}`).not.toBe(
          await css(page, on, "color"),
        );
      await openSelect(page, "state-trigger");
      await expect(page.getByTestId("sopt-a")).toBeVisible();
      await expect(page.getByTestId("sopt-c")).not.toHaveCSS(
        "color",
        await css(page, "sopt-a", "color"),
      );
    });
  });
});

test.describe("print (R24)", () => {
  test("dark tones print as dark text on paper and the checked fill is kept", async ({
    page,
  }) => {
    await open(page, "tones", 600);
    await page.emulateMedia({ media: "print" });
    for (const tone of ["inverse", "brand"]) {
      const style = (id: string) =>
        page
          .getByTestId(`${id}-${tone}`)
          .evaluate((el) => getComputedStyle(el).color);
      // Text must read on white, the paper, not on the dark tone fill. Polled:
      // a link transitions its colour and the switch to print starts a fade.
      for (const id of ["text", "muted", "link"])
        await expect
          .poll(async () => contrast(await style(id), "rgb(255, 255, 255)"), {
            message: `${id} in ${tone}`,
          })
          .toBeGreaterThanOrEqual(4.5);
      const fill = await page
        .getByTestId(`tone-${tone}`)
        .evaluate((el) => getComputedStyle(el).backgroundImage);
      expect(fill).toBe("none");
    }

    // The filled Button keeps its fill too (checked below on the tones case).
    expect(
      await page
        .getByTestId("primary-inverse")
        .evaluate((el) => getComputedStyle(el).printColorAdjust),
    ).toBe("exact");

    await open(page, "states");
    await page.emulateMedia({ media: "print" });
    for (const id of ["check-on", "radio-on"])
      expect(
        await page
          .getByTestId(id)
          .evaluate((el) => getComputedStyle(el).printColorAdjust),
        id,
      ).toBe("exact");
  });
});

// R38: these states used to be asserted as class names in jsdom, which pass when
// a class is present but wrong (R19 passed every test). Here the browser
// computes the style, and each pair differs only in the state under test.
test.describe("state styles are what the browser paints (R38)", () => {
  const read = (page: Page, testId: string, prop: string) =>
    page
      .getByTestId(testId)
      .evaluate(
        (el, p) =>
          getComputedStyle(el)[p as keyof CSSStyleDeclaration] as string,
        prop,
      );

  test.beforeEach(async ({ page }) => {
    await open(page, "styles", 900);
  });

  test("Button: disabled has its own fill and cursor; sm and md follow the control scale", async ({
    page,
  }) => {
    expect(await read(page, "btn-off", "backgroundColor")).not.toBe(
      await read(page, "btn-on", "backgroundColor"),
    );
    // A disabled Button takes no pointer events (it does not set a cursor).
    expect(await read(page, "btn-off", "pointerEvents")).toBe("none");
    const [sm, md] = [await rect(page, "btn-sm"), await rect(page, "btn-md")];
    expect(sm.height).toBeLessThan(md.height);
    // The same control tokens drive Input, so the heights match.
    expect(
      Math.abs(sm.height - (await rect(page, "in-sm")).height),
    ).toBeLessThan(1);
    expect(
      Math.abs(md.height - (await rect(page, "in-on")).height),
    ).toBeLessThan(1);
  });

  test("Input: disabled has its own fill and cursor; invalid has its own border", async ({
    page,
  }) => {
    expect(await read(page, "in-off", "backgroundColor")).not.toBe(
      await read(page, "in-on", "backgroundColor"),
    );
    expect(await read(page, "in-off", "cursor")).toBe("not-allowed");
    expect(await read(page, "in-bad", "borderTopColor")).not.toBe(
      await read(page, "in-on", "borderTopColor"),
    );
  });

  test("Checkbox: checked, disabled and invalid each look different from the plain one", async ({
    page,
  }) => {
    const plain = await read(page, "cb-on", "backgroundColor");
    expect(await read(page, "cb-checked", "backgroundColor")).not.toBe(plain);
    expect(await read(page, "cb-off", "backgroundColor")).not.toBe(plain);
    expect(await read(page, "cb-off", "cursor")).toBe("not-allowed");
    expect(await read(page, "cb-bad", "borderTopColor")).not.toBe(
      await read(page, "cb-on", "borderTopColor"),
    );
  });

  test("Select: a disabled trigger has its own fill; the open list is a raised, shadowed surface", async ({
    page,
  }) => {
    expect(await read(page, "sel-off", "backgroundColor")).not.toBe(
      await read(page, "sel-on", "backgroundColor"),
    );
    const raised = await read(page, "card-raised", "backgroundColor");
    await openSelect(page, "sel-on");
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    await expect(list).toHaveCSS("background-color", raised);
    await expect(list).not.toHaveCSS("box-shadow", "none");
  });

  test("Link: inline is underlined; standalone is underlined only on focus or hover", async ({
    page,
    browserName,
  }) => {
    await expect(page.getByTestId("link-inline")).toHaveCSS(
      "text-decoration-line",
      /underline/,
    );
    const standalone = page.getByTestId("link-standalone");
    await expect(standalone).not.toHaveCSS("text-decoration-line", /underline/);
    await standalone.focus();
    await expect(standalone).toHaveCSS("text-decoration-line", /underline/);
    await standalone.blur();
    await expect(standalone).not.toHaveCSS("text-decoration-line", /underline/);
    // Tailwind applies `hover:` only where the browser reports hover support,
    // which Playwright's WebKit does not.
    if (browserName !== "webkit") {
      await standalone.hover();
      await expect(standalone).toHaveCSS("text-decoration-line", /underline/);
    }
  });
});

test.describe("motion", () => {
  test("Button and Link transition, and stop under reduced motion", async ({
    page,
  }) => {
    await open(page, "controls");
    const duration = (id: string) =>
      page
        .getByTestId(id)
        .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(await duration("button")).not.toBe("0s");
    expect(await duration("link")).not.toBe("0s");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await duration("button")).toBe("0s");
    expect(await duration("link")).toBe("0s");
  });
});
