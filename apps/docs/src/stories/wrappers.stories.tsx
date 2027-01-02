import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@puranderdua/ui";

const meta = {
  title: "Components/Badge",
  parameters: {
    docs: {
      description: {
        component:
          "A React wrapper around `ds-badge`: a status, a count or a category in a word or two. It is not a control. The words must carry the meaning; colour alone does not.",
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
