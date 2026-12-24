// The server-rendering checks of spec 2.6, for apps with `"ssr": true`.
import { expect, test } from "@playwright/test";
import { collectErrors } from "./console";

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });

  test("the server's HTML is complete", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Archive" }),
    ).toHaveAccessibleDescription("Hidden from lists, not deleted");
    await expect(page.getByText("Hidden from lists, not deleted")).toBeHidden();
    // The React Badge is finished too, styled by ui's foundations.css alone.
    await expect(page.locator("ds-badge[variant='info']")).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );

    await page.goto("/probe");
    // Rendered in the shadow root by the server, from an array property.
    await expect(page.getByRole("button", { name: "Alpha" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Beta" })).toBeVisible();
    await expect(page.locator("ds-probe")).toHaveAttribute("label", "Letters");
  });
});

test("a utility class of the app wins over an element's style", async ({
  page,
}) => {
  await page.goto("/");
  // px-4 is 16px; a badge's own padding is 8px.
  await expect(page.locator("ds-badge[variant='info']")).toHaveCSS(
    "padding-left",
    "16px",
  );
});

test("events and object properties work after load", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/probe");
  await page.getByRole("button", { name: "Beta" }).click();
  await expect(page.getByRole("status")).toHaveText("Picked Beta");
  await page.getByRole("button", { name: "Add a letter" }).click();
  await expect(page.getByRole("button", { name: "Gamma" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a tooltip event reaches React after hydration", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  // Hovering opens the hint and reports it to the app.
  await expect(async () => {
    await page.mouse.move(0, 0);
    await page.getByRole("button", { name: "Archive" }).hover();
    await expect(page.getByRole("status")).toHaveText("Hint opened", {
      timeout: 1000,
    });
  }).toPass({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("a streamed part arrives complete and works", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/stream");
  await page.getByRole("button", { name: "Alpha" }).click();
  await expect(page.getByRole("status")).toHaveText("Picked Alpha");
  expect(errors).toEqual([]);
});

test("page-to-page navigation renders and wires the elements", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Probe" }).click();
  await page.getByRole("button", { name: "Beta" }).click();
  await expect(page.getByRole("status")).toHaveText("Picked Beta");
  await page.getByRole("link", { name: "Home" }).click();
  await expect(
    page.getByRole("button", { name: "Archive" }),
  ).toHaveAccessibleDescription("Hidden from lists, not deleted");
  expect(errors).toEqual([]);
});
