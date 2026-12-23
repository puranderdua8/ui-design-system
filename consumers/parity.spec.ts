// The style-only elements against today's React components, by computed style.
import { expect, test } from "@playwright/test";

test("Stack, Text and Heading match the React output", async ({ page }) => {
  await page.goto("/parity");
  const pairs = await page.locator("[data-pair]").evaluateAll((all) =>
    all.map((pair) => {
      const [react, element] = pair.children as unknown as HTMLElement[];
      const stack = (pair as HTMLElement).dataset.pair!.includes(" stack ");
      const properties = stack
        ? ["display", "flex-direction", "row-gap", "align-items", "height"]
        : [
            "font-family",
            "font-size",
            "font-weight",
            "line-height",
            "letter-spacing",
            "color",
            "margin-top",
            "margin-bottom",
            "height",
          ];
      const look = (el: Element) => {
        const computed = getComputedStyle(el);
        return properties.map((p) => `${p}: ${computed.getPropertyValue(p)}`);
      };
      // The text's look must reach the real element inside the wrapper.
      const inside = stack ? element : element.firstElementChild!;
      return {
        name: (pair as HTMLElement).dataset.pair,
        react: look(react),
        host: look(element),
        inside: look(inside),
      };
    }),
  );
  expect(pairs.length).toBe(3 * 17);
  for (const { name, react, host, inside } of pairs) {
    expect.soft(host, name).toEqual(react);
    expect.soft(inside, name).toEqual(react);
  }
});
