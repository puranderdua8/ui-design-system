import { Stack, Text, ToggleGroup, ToggleGroupItem } from "@puranderdua/ui";

export const Demo = () => (
  <Stack gap="md">
    <Stack gap="xs">
      <Text as="span" variant="label" id="toggle-align">
        Alignment (one at a time)
      </Text>
      <ToggleGroup
        type="single"
        defaultValue="left"
        aria-labelledby="toggle-align"
      >
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="centre">Centre</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
    </Stack>
    <Stack gap="xs">
      <Text as="span" variant="label" id="toggle-format">
        Formatting (any number)
      </Text>
      <ToggleGroup
        type="multiple"
        defaultValue={["bold"]}
        aria-labelledby="toggle-format"
      >
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline" disabled>
          Underline
        </ToggleGroupItem>
      </ToggleGroup>
    </Stack>
  </Stack>
);
