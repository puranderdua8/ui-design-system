// Dev only: React reports server and client attribute mismatches here and not in
// production (trial, rule B).
import { expect, test } from "@playwright/test";
import { collectErrors } from "./console";

for (const route of ["/", "/probe", "/stream", "/field"])
  test(`${route} hydrates with no error in dev`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(route);
    // A button that React has hydrated; then let late reports arrive.
    await page.waitForFunction(() => {
      const button = document.querySelector("button");
      return (
        !!button && Object.keys(button).some((k) => k.startsWith("__react"))
      );
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
