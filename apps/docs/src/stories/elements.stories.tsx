import type { Meta, StoryObj } from "@storybook/react-vite";
import "@puranderdua/elements";
import "@puranderdua/elements/styles.css";

const meta = {
  title: "Elements/Button and Tooltip",
  parameters: {
    docs: {
      description: {
        component:
          "Web components from `@puranderdua/elements`, used as plain tags. `ds-button` wraps a real `<button>`; `ds-tooltip` shows its `content` slot on hover and keyboard focus.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {(["primary", "secondary"] as const).map((variant) =>
        (["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <ds-button key={variant + size} variant={variant} size={size}>
            <button type="button">
              {variant} {size}
            </button>
          </ds-button>
        )),
      )}
      <ds-button loading="">
        <button type="button">Saving</button>
      </ds-button>
    </div>
  ),
};

export const Tooltip: Story = {
  render: () => (
    <div style={{ padding: "4rem 1rem" }}>
      <ds-tooltip>
        <ds-button variant="secondary">
          <button type="button">Archive</button>
        </ds-button>
        <span slot="content">Hidden from lists, not deleted</span>
      </ds-tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Open, so the accessibility check covers the panel.
    await customElements.whenDefined("ds-tooltip");
    canvasElement.querySelector("ds-tooltip")?.setAttribute("open", "");
  },
};
