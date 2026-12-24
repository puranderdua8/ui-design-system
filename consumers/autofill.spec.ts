// The browser's own autofill on ds-input, driven through the DevTools protocol.
// The headless shell has no Autofill domain, so this needs the full Chromium.
import { expect, test } from "@playwright/test";

test.use({ channel: "chromium" });

test("autofill fills the inputs", async ({ page }) => {
  await page.goto("/field");
  await page.waitForFunction(() => !!customElements.get("ds-field"));
  const session = await page.context().newCDPSession(page);
  const { root } = await session.send("DOM.getDocument");
  const { nodeId } = await session.send("DOM.querySelector", {
    nodeId: root.nodeId,
    selector: "#name",
  });
  const { node } = await session.send("DOM.describeNode", { nodeId });
  await session.send("Autofill.trigger", {
    fieldId: node.backendNodeId,
    address: {
      fields: [
        { name: "NAME_FULL", value: "Ada Lovelace" },
        { name: "EMAIL_ADDRESS", value: "ada@example.com" },
      ],
    },
  });
  await expect(page.locator("#name")).toHaveValue("Ada Lovelace");
  await expect(page.locator("#email")).toHaveValue("ada@example.com");
});
