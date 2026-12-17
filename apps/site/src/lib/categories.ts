export const categories = [
  {
    slug: "typography",
    title: "Typography",
    description:
      "Text and Heading, with the element chosen apart from the look.",
    components: ["Text", "Heading"],
  },
  {
    slug: "layout",
    title: "Layout",
    description: "Container, Grid, Stack, Cluster, Section, Split and Sidebar.",
    components: [
      "Container",
      "Grid",
      "Stack",
      "Cluster",
      "Section",
      "Split",
      "Sidebar",
    ],
  },
  {
    slug: "forms",
    title: "Forms",
    description:
      "Label, Field, Fieldset, Input, Checkbox, RadioGroup, Select, Slider, RadioCard and ToggleGroup.",
    components: [
      "Label",
      "Field",
      "Fieldset",
      "Input",
      "Checkbox",
      "RadioGroup",
      "Select",
      "Slider",
      "RadioCard",
      "ToggleGroup",
    ],
  },
  {
    slug: "actions",
    title: "Actions",
    description:
      "Button variants and sizes, a button that renders a link, Link itself, and AlertDialog for confirming an action.",
    components: ["Button", "Link", "AlertDialog"],
  },
  {
    slug: "display",
    title: "Display",
    description: "Card, Tabs and Banner.",
    components: ["Card", "Tabs", "Banner"],
  },
] as const;

type Category = (typeof categories)[number];
export type CategorySlug = Category["slug"];
