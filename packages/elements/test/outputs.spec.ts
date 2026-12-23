// Both builds of one element, loaded from plain files (spec 2.4, 2.5).
import { expect, test, type Page } from "@playwright/test";

const open = async (page: Page, path: string) => {
  const requests: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => requests.push(new URL(r.url()).pathname));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(path);
  await expect(page.locator("ds-sample .text")).toHaveCSS(
    "color",
    "rgb(12, 34, 56)",
  );
  return { requests, errors };
};

test("default build: styled, with no stylesheet request and no polyfill", async ({
  page,
}) => {
  const { requests, errors } = await open(page, "/default.html");
  expect(errors).toEqual([]);
  expect(requests.filter((p) => /\.css$|es-module-shims/.test(p))).toEqual([]);
});

test("native build: the polyfill loads only where the import fails", async ({
  page,
}) => {
  const { requests } = await open(page, "/native.html");
  const supported = await page.evaluate(() =>
    import("data:text/css," as string, { with: { type: "css" } }).then(
      () => true,
      () => false,
    ),
  );
  expect(requests).toContain("/out/native/ds-sample.css");
  expect(requests.some((p) => p.includes("es-module-shims"))).toBe(!supported);
  test.info().annotations.push({
    type: "css-import",
    description: supported ? "native" : "polyfilled",
  });
  console.log(
    `${test.info().project.name}: CSS module import ${supported ? "native" : "polyfilled"}`,
  );
});
