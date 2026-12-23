import type { Meta, StoryObj } from "@storybook/react-vite";
import "@puranderdua/elements";
import "@puranderdua/elements/styles.css";

const meta = {
  title: "Elements/Stack, Text and Badge",
  parameters: {
    docs: {
      description: {
        component:
          "Style-only elements: `styles.css` does all the work. For a heading, keep the real tag and wrap it: `<ds-text variant=\"h2\"><h2>…</h2></ds-text>`. `variant` sets the look, the tag sets the meaning, so pick the tag by the page's outline. A badge's words must carry its meaning; colour alone does not.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TypeRoles: Story = {
  render: () => (
    <ds-stack gap="sm">
      <ds-text variant="h2">
        <h2>Orders</h2>
      </ds-text>
      <ds-text variant="lead">
        <p>A lead paragraph.</p>
      </ds-text>
      <ds-text>
        <p>Body text.</p>
      </ds-text>
      <ds-text variant="label">Label</ds-text>
      <ds-text variant="caption">Caption</ds-text>
    </ds-stack>
  ),
};

export const Badges: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      <ds-badge>Draft</ds-badge>
      <ds-badge variant="accent">New</ds-badge>
      <ds-badge variant="success">Paid</ds-badge>
      <ds-badge variant="warning">Due soon</ds-badge>
      <ds-badge variant="info">Sent</ds-badge>
      <ds-badge variant="danger">Failed</ds-badge>
    </div>
  ),
};
