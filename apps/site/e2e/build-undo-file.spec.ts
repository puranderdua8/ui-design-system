import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { builderContent } from "../src/content/builder";

// S61: the review's B01 (project file save and open), B02 (a colour drag is one undo
// step) and B03 (two drags are two steps), plus the text size slider.

const { buttons, errors, shell, look, colour, typography } = builderContent;

const ready = async (page: Page) => {
  await expect(page.locator("main")).toHaveAttribute("data-hydrated", "true");
};

const openStep = async (page: Page, id: string) => {
  await page.goto("/build");
  await ready(page);
  await page.getByRole("button", { name: shell.chooser.newProject }).click();
  await page.waitForURL("**/build/start");
  await page.goto(`/build/${id}`);
  await ready(page);
};

const undoButton = (page: Page) =>
  page.getByRole("button", { name: buttons.undo, exact: true });

/** Clicks Undo until it is disabled and returns how many steps there were. */
const undoSteps = async (page: Page): Promise<number> => {
  let steps = 0;
  while ((await undoButton(page).isEnabled()) && steps < 150) {
    await undoButton(page).click();
    steps += 1;
  }
  return steps;
};

/** A drag of the slider's thumb: down, a few moves, up. */
const drag = async (page: Page, slider: Locator, distance: number) => {
  await slider.scrollIntoViewIfNeeded();
  const box = await slider.boundingBox();
  if (!box) throw new Error("slider has no box");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i += 1)
    await page.mouse.move(x + (distance * i) / 6, y);
  await page.mouse.up();
};

test("one colour-picker drag is one undo step and keeps what came before (B02)", async ({
  page,
}) => {
  await openStep(page, "colour");
  await page
    .getByTestId("brand-colour")
    .getByLabel(colour.brandLabel, { exact: true })
    .fill("#1d3f8f");
  await expect(undoButton(page)).toBeEnabled();

  // What a picker does while it is dragged: many input events, then one change.
  await page
    .getByTestId("brand-colour")
    .locator('input[type="color"]')
    .evaluate((input: HTMLInputElement) => {
      const set = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )!.set!;
      for (let i = 0; i < 120; i += 1) {
        set.call(
          input,
          `#${(0x200000 + i * 1000).toString(16).padStart(6, "0")}`,
        );
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });

  // The typed colour and the drag: two steps, not the 100-step cap.
  expect(await undoSteps(page)).toBe(2);
});

test("two drags of one slider are two undo steps (B03)", async ({ page }) => {
  await openStep(page, "shape");
  const slider = page.getByRole("slider", { name: look.cornersFineTune });
  await drag(page, slider, 40);
  await drag(page, slider, -80);
  expect(await undoSteps(page)).toBe(2);
});

test("one drag of the text size slider is one undo step", async ({ page }) => {
  await openStep(page, "typography");
  const slider = page.getByRole("slider", { name: typography.sizeFineTune });
  await drag(page, slider, 60);
  expect(await undoSteps(page)).toBe(1);
});

test("Save file and Open a project file round-trip a design system (B01)", async ({
  page,
}) => {
  await page.goto("/build");
  await ready(page);
  await page
    .getByRole("button", { name: `${buttons.rename} My design system` })
    .click();
  await page.getByLabel(shell.chooser.renameLabel).fill("Harbour");
  await page.getByRole("button", { name: buttons.rename, exact: true }).click();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: `${buttons.saveFile} Harbour` }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("harbour.design-system.json");
  const text = await readFile((await download.path())!, "utf8");
  expect(JSON.parse(text)).toMatchObject({
    format: "ds-project",
    name: "Harbour",
  });

  // Opening adds a new project and leaves the existing one alone.
  await page.getByTestId("open-file").setInputFiles({
    name: "harbour.design-system.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  });
  await expect(page.getByTestId("file-added")).toHaveText(
    shell.chooser.fileAdded.replace("{name}", "Harbour"),
  );
  await expect(page.getByTestId("project-name")).toHaveText([
    "Harbour",
    "Harbour",
  ]);
});

test("a file that is too big, too new or not a project says so and changes nothing (B01)", async ({
  page,
}) => {
  await page.goto("/build");
  await ready(page);
  const names = page.getByTestId("project-name");
  await expect(names).toHaveCount(1);
  const input = page.getByTestId("open-file");

  const file = (body: string) => ({
    name: "x.json",
    mimeType: "application/json",
    buffer: Buffer.from(body),
  });
  const cases: [string, { message: string }][] = [
    ["x".repeat(500_000), errors.fileTooLarge],
    [
      JSON.stringify({ format: "ds-project", version: 99, state: {} }),
      errors.fileNewer,
    ],
    [JSON.stringify({ hello: "world" }), errors.fileInvalid],
    ["this is not json", errors.fileInvalid],
  ];
  for (const [body, error] of cases) {
    await input.setInputFiles(file(body));
    await expect(page.getByText(error.message)).toBeVisible();
    await expect(names).toHaveCount(1);
  }
});
