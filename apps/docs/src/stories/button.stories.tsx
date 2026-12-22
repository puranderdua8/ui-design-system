import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Cluster,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Stack,
} from "@puranderdua/ui";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          '**Usage.** `variant` primary | secondary, `size` xs | sm | md | lg | xl, shared with `Input` and `SelectTrigger`. `data-ds-density` on any region tightens or loosens them. `type` is `"button"` by default, so set `type="submit"` for a form\'s submit button. `asChild` renders your element (a link, `next/link`) instead; it gets no default `type`.\n\n**Accessibility.** A native `<button>` with a visible focus ring and a target of at least 24px. A disabled button is not focusable. Give an icon-only button an `aria-label`.',
      },
    },
  },
  args: { children: "Button" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary"] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Small: Story = { args: { size: "sm" } };
export const Disabled: Story = { args: { disabled: true } };

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="secondary">
      <a href="#example">Link styled as a button</a>
    </Button>
  ),
};

const variants = ["primary", "secondary"] as const;
const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/** The three sized controls, at every size, in each density. */
export const Sizes: Story = {
  render: () => (
    <Stack gap="lg">
      {(["compact", "comfortable", "spacious"] as const).map((density) => (
        <Stack key={density} gap="sm" data-ds-density={density}>
          <span>{density}</span>
          {sizes.map((size) => (
            <Cluster key={size} gap="sm" align="center">
              <Button size={size}>Button {size}</Button>
              <Input
                size={size}
                aria-label={`${density} ${size} name`}
                placeholder={size}
              />
              <Select defaultValue="a">
                <SelectTrigger
                  size={size}
                  aria-label={`${density} ${size} letter`}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a">Option a</SelectItem>
                </SelectContent>
              </Select>
            </Cluster>
          ))}
        </Stack>
      ))}
    </Stack>
  ),
};

/** Every variant × size × state. Use Tab to see the focus ring. */
export const Matrix: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-4">
      <span />
      <span className="font-medium">Default</span>
      <span className="font-medium">Disabled</span>
      {variants.flatMap((variant) =>
        sizes.map((size) => (
          <div key={`${variant}-${size}`} className="contents">
            <span>
              {variant} / {size}
            </span>
            <div>
              <Button variant={variant} size={size}>
                Button
              </Button>
            </div>
            <div>
              <Button variant={variant} size={size} disabled>
                Button
              </Button>
            </div>
          </div>
        )),
      )}
    </div>
  ),
};
