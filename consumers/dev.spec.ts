// Dev only: React reports server and client attribute mismatches here and not in
// production (trial, rule B).
import { expect, test } from "@playwright/test";
import { collectErrors } from "./console";

for (const route of ["/", "/probe", "/stream", "/field"])
  test(`${route} hydrates with no error in dev`, async ({ page }) => {
    const errors = collectErrors(page);
    // Counted here: Firefox sometimes never reports "networkidle" for a dev
    // page that has no request open.
    const open = new Set<object>();
    page.on("request", (request) => open.add(request));
    page.on("requestfinished", (request) => open.delete(request));
    page.on("requestfailed", (request) => open.delete(request));
    await page.goto(route);
    // A button that React has hydrated; then let late reports arrive.
    await page.waitForFunction(() => {
      const button = document.querySelector("button");
      return (
        !!button && Object.keys(button).some((k) => k.startsWith("__react"))
      );
    });
    await expect.poll(() => open.size).toBe(0);
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
