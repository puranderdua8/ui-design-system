import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Tooltip } from "@puranderdua/ui";

const meta = {
  title: "Components/Badge and Tooltip",
  parameters: {
    docs: {
      description: {
        component:
          "React wrappers around `ds-badge` and `ds-tooltip`. A badge's words must carry its meaning; colour alone does not. A tooltip is a short extra hint: it opens on hover and keyboard focus and closes on Escape, its child must be focusable and pass `aria-describedby` on, and it holds no links or anything needed to finish the task.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Badges: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
      <Badge>Draft</Badge>
      <Badge variant="success">Paid</Badge>
      <Badge variant="danger">Failed</Badge>
    </div>
  ),
};

export const Hint: Story = {
  render: () => (
    <div style={{ padding: "3rem" }}>
      <Tooltip content="Hidden from lists, not deleted">
        <Button variant="secondary">Archive</Button>
      </Tooltip>
    </div>
  ),
};
