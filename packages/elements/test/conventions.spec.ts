// The conventions of spec 2.3, on ds-button and ds-tooltip.
import { expect, test, type Page } from "@playwright/test";

// The page's form navigates when it submits.
const submits = (page: Page) =>
  page.evaluate(() => {
    const seen = { count: 0 };
    Object.assign(window, { seen });
    document.querySelector("form")!.addEventListener("submit", (e) => {
      e.preventDefault();
      seen.count++;
    });
  });
const count = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { seen: { count: number } }).seen.count,
  );

test("button: the real button submits, and a loading one does not", async ({
  page,
}) => {
  await page.goto("/default.html");
  await submits(page);
  await page.getByRole("button", { name: "Save", exact: true }).press("Enter");
  expect(await count(page)).toBe(1);

  const busy = page.locator("#busy button");
  await expect(busy).toHaveAttribute("aria-busy", "true");
  await busy.click();
  await busy.press("Enter");
  expect(await count(page)).toBe(1);

  // Properties mirror attributes.
  await page.locator("#busy").evaluate((el: HTMLElement) => {
    (el as HTMLElement & { loading: boolean }).loading = false;
  });
  await expect(busy).not.toHaveAttribute("aria-busy");
  await busy.click();
  expect(await count(page)).toBe(2);
});

test("button: a property set before the element is defined is kept", async ({
  page,
}) => {
  await page.goto("/default.html");
  const attribute = await page.evaluate(async () => {
    const el = document.createElement("x-late") as HTMLElement & {
      variant?: string;
    };
    el.variant = "secondary";
    document.body.append(el);
    const { DsButton } = await import("/one/button.js" as string);
    customElements.define("x-late", class extends DsButton {});
    return el.getAttribute("variant");
  });
  expect(attribute).toBe("secondary");
});

// React, Vue and Angular clear a prop by setting the property to undefined or null.
test("a property set to undefined or null removes its attribute", async ({
  page,
}) => {
  await page.goto("/default.html");
  const left = await page.evaluate(() => {
    const props = {
      "ds-button": ["variant", "size"],
      "ds-input": ["size"],
      "ds-stack": ["gap", "align"],
      "ds-text": ["variant"],
      "ds-badge": ["variant"],
    };
    return Object.entries(props).flatMap(([tag, names]) =>
      names.flatMap((name) =>
        [undefined, null].flatMap((empty) => {
          const el = document.createElement(tag);
          el.setAttribute(name, "x");
          (el as unknown as Record<string, unknown>)[name] = empty;
          return el.hasAttribute(name) ? [`${tag}.${name}=${empty}`] : [];
        }),
      ),
    );
  });
  expect(left).toEqual([]);
});

// The attribute types give a boolean as "", and React 19 sets that as a property.
test('a boolean property set to "" is on, and undefined turns it off', async ({
  page,
}) => {
  await page.goto("/default.html");
  const seen = await page.evaluate(async () => {
    const result: string[] = [];
    for (const [tag, name] of [
      ["ds-button", "loading"],
      ["ds-tooltip", "open"],
    ] as const) {
      const el = document.createElement(tag);
      document.body.append(el);
      const props = el as unknown as Record<string, unknown>;
      for (const value of ["", undefined, undefined, true, null]) {
        props[name] = value;
        await new Promise((done) => setTimeout(done));
        result.push(`${tag} ${String(value)}: ${el.hasAttribute(name)}`);
      }
      el.remove();
    }
    return result;
  });
  const expected = ["ds-button", "ds-tooltip"].flatMap((tag) => [
    `${tag} : true`,
    `${tag} undefined: false`,
    `${tag} undefined: false`,
    `${tag} true: true`,
    `${tag} null: false`,
  ]);
  expect(seen).toEqual(expected);
});

test("hidden hides every element", async ({ page }) => {
  await page.goto("/default.html");
  const response = await page.request.get("/dist/custom-elements.json");
  const manifest = (await response.json()) as {
    modules: { declarations: { tagName?: string }[] }[];
  };
  const tags = manifest.modules
    .flatMap((m) => m.declarations)
    .flatMap((d) => d.tagName ?? []);
  expect(tags.length).toBeGreaterThan(5);
  const shown = await page.evaluate((all) => {
    return all.filter((tag) => {
      const el = document.createElement(tag);
      el.hidden = true;
      document.body.append(el);
      return getComputedStyle(el).display !== "none";
    });
  }, tags);
  expect(shown).toEqual([]);
});

test("tooltip: opens on focus, closes on Escape, and says so", async ({
  page,
}) => {
  await page.goto("/default.html");
  await page.evaluate(() => {
    const events: string[] = [];
    Object.assign(window, { events });
    for (const type of ["ds-open", "ds-close"])
      document.addEventListener(type, () => events.push(type));
  });
  const events = () =>
    page.evaluate(
      () => (window as unknown as { events: string[] }).events as string[],
    );
  const tooltip = page.locator("#plain");
  const panel = tooltip.locator(".panel");

  await page.locator("#busy button").focus();
  // WebKit on macOS moves between buttons with Alt+Tab.
  const tab = test.info().project.name === "webkit" ? "Alt+Tab" : "Tab";
  await page.keyboard.press(tab);
  await expect(tooltip.locator("button")).toBeFocused();
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(tooltip).not.toHaveAttribute("open");
  expect(await events()).toEqual(["ds-open", "ds-close"]);

  // What the app sets is not reported back to it.
  await tooltip.evaluate((el: HTMLElement) => el.setAttribute("open", ""));
  await expect(panel).toBeVisible();
  await tooltip.evaluate((el: HTMLElement) => el.removeAttribute("open"));
  await expect(panel).toBeHidden();
  expect(await events()).toEqual(["ds-open", "ds-close"]);
});

test("tooltip: the pointer can move onto it, and it sits by its control", async ({
  page,
}) => {
  await page.goto("/default.html");
  const trigger = page.locator("#plain button");
  const panel = page.locator("#plain .panel");
  await trigger.hover();
  await expect(panel).toBeVisible();
  const [a, b] = [(await trigger.boundingBox())!, (await panel.boundingBox())!];
  expect(b.y + b.height).toBeLessThanOrEqual(a.y);
  expect(a.y - (b.y + b.height)).toBeLessThan(8);
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.waitForTimeout(250);
  await expect(panel).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(panel).toBeHidden();
});

test("tooltip: closes when the pointer leaves a clicked control", async ({
  page,
}) => {
  await page.goto("/default.html");
  const trigger = page.locator("#plain button");
  const panel = page.locator("#plain .panel");
  await trigger.hover();
  await expect(panel).toBeVisible();
  await trigger.click();
  await page.mouse.move(0, 0);
  await expect(panel).toBeHidden();
});

test("tooltip: an open one follows its control on scroll", async ({ page }) => {
  await page.goto("/default.html");
  await page.evaluate(() => (document.body.style.paddingBottom = "2000px"));
  await page.locator("#plain").evaluate((el) => el.setAttribute("open", ""));
  const trigger = page.locator("#plain button");
  const panel = page.locator("#plain .panel");
  await expect(panel).toBeVisible();
  const gap = async () =>
    (await panel.boundingBox())!.y - (await trigger.boundingBox())!.y;
  const before = await gap();
  await page.evaluate(() => scrollTo(0, 20));
  await expect.poll(gap).toBeCloseTo(before, 0);
});

test("tooltip: the control is described; an authored id is kept", async ({
  page,
}) => {
  await page.goto("/default.html");
  await expect(
    page.getByRole("button", { name: "Archive" }),
  ).toHaveAccessibleDescription("Hidden from lists, not deleted");
  const link = page.getByRole("link", { name: "Help" });
  await expect(link).toHaveAttribute("aria-describedby", "help own");
  await expect(link).toHaveAccessibleDescription(
    "Opens in this tab. Read the guide",
  );
});

test("before the script: controls work and hints take no space", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/default.html");
  const save = page.getByRole("button", { name: "Save", exact: true });
  await expect(save).toHaveCSS("display", "flex");
  await expect(save).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator('#plain [slot="content"]')).toBeHidden();
  const [host, control] = [
    (await page.locator("#plain").boundingBox())!,
    (await page.locator("#plain button").boundingBox())!,
  ];
  expect(host.height).toBeCloseTo(control.height, 0);
  await context.close();
});

test("two versions on one page: one warning, no error, the first stays", async ({
  page,
}) => {
  const warnings: string[] = [];
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.text().includes("@puranderdua/elements")) warnings.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/twice.html");
  await page.waitForLoadState("load");
  expect(errors).toEqual([]);
  expect(warnings).toHaveLength(1);
  expect(warnings[0]).toContain("version 9.9.9 is ignored");
  expect(
    await page.evaluate(() =>
      ["ds-button", "ds-tooltip"].map(
        (tag) =>
          (customElements.get(tag) as unknown as { dsVersion: string })
            .dsVersion,
      ),
    ),
  ).toEqual(["0.1.0", "0.1.0"]);
});
