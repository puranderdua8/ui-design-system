// Every app's page must look finished before any script runs.
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("the style-only elements look finished with JavaScript off", async ({
  page,
}) => {
  await page.goto("/");
  const stack = page.locator("ds-stack[gap='sm']");
  await expect(stack).toHaveCSS("display", "flex");
  await expect(stack).toHaveCSS("flex-direction", "column");
  await expect(stack).not.toHaveCSS("row-gap", "normal");

  const heading = page.getByRole("heading", { level: 2, name: "Orders" });
  const body = page.getByText("The latest order of each customer.");
  const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
  expect(await heading.evaluate(size)).toBeGreaterThan(
    await body.evaluate(size),
  );

  await expect(page.getByText("Updated daily")).toBeVisible();
  const paid = page.locator("ds-badge[variant='success']");
  await expect(paid).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});
