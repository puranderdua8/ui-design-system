// Springs, tempo and the travel multiplier (S71, D-188). The probe is what a
// moving part looks like: a distance multiplied by --ds-motion-travel, a spatial
// spring for the move and an effects spring for the fade.
import { expect, test, type Page } from "@playwright/test";

const duration = (kind: string) =>
  `calc(var(--ds-motion-spring-${kind}-normal-duration) * var(--ds-motion-tempo))`;

const openProbePage = async (
  page: Page,
  reducedMotion: "reduce" | "no-preference",
) => {
  await page.emulateMedia({ reducedMotion });
  await page.goto("/?case=environments");
  await page.addStyleTag({
    content: `
      #probe {
        position: fixed; top: 0; left: 0; width: 10px; height: 10px;
        translate: calc(100px * var(--ds-motion-travel)) 0;
        opacity: 0.2;
        transition:
          translate ${duration("spatial")} var(--ds-motion-spring-spatial-normal),
          opacity ${duration("effects")} var(--ds-motion-spring-effects-normal);
      }
      #probe[data-open] { translate: 0 0; opacity: 1; }`,
  });
  await page.evaluate(() => {
    document.body.appendChild(document.createElement("div")).id = "probe";
  });
  return page.locator("#probe");
};

// Opens the probe and returns where it was on every frame until it arrived.
const open = (page: Page) =>
  page.evaluate(async () => {
    const probe = document.getElementById("probe")!;
    const seen = [probe.getBoundingClientRect().x];
    probe.dataset.open = "";
    do {
      seen.push(probe.getBoundingClientRect().x);
      await new Promise(requestAnimationFrame);
    } while (probe.getAnimations().length);
    seen.push(probe.getBoundingClientRect().x);
    return seen;
  });

test("a spring moves the probe along its linear() curve", async ({ page }) => {
  const probe = await openProbePage(page, "no-preference");
  await expect(probe).toHaveCSS("transition-timing-function", /^linear\(/);
  const seen = await open(page);
  expect(seen[0]).toBe(100);
  expect(seen.at(-1)).toBe(0);
  await expect(probe).toHaveCSS("opacity", "1");
});

test("with reduced motion nothing moves and the state is reached", async ({
  page,
}) => {
  const probe = await openProbePage(page, "reduce");
  expect(new Set(await open(page))).toEqual(new Set([0]));
  await expect(probe).toHaveCSS("opacity", "1");
});

test("with reduced motion every control still reaches its states", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?case=environments");
  const where = () =>
    page
      .locator("[data-testid]")
      .evaluateAll((elements) =>
        elements.map((el) => JSON.stringify(el.getBoundingClientRect())),
      );
  const before = await where();

  const checkbox = page.getByTestId("checkbox");
  await checkbox.press("Space");
  await expect(checkbox).toHaveAttribute("data-state", "checked");
  await expect(checkbox).toHaveCSS("transition-duration", "0s");
  await page.getByTestId("radio-b").press("Space");
  await expect(page.getByTestId("radio-b")).toHaveAttribute(
    "data-state",
    "checked",
  );
  await page.getByTestId("tab-two").press("Enter");
  await expect(page.getByTestId("tab-two")).toHaveAttribute(
    "data-state",
    "active",
  );
  expect(await where()).toEqual(before);
});

test("tempo multiplies the duration of a transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?case=environments");
  const button = page.getByTestId("button-primary");
  await expect(button).toHaveCSS("transition-duration", "0.2s");
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--ds-motion-tempo", "1.5"),
  );
  await expect(button).toHaveCSS("transition-duration", "0.3s");
});
