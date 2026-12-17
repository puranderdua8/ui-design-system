"use client";

import { Field, Slider, Stack } from "@puranderdua/ui";

export const Demo = () => (
  <Stack gap="md" className="w-full">
    <Field label="Text size" description="Arrow keys move one step.">
      <Slider
        defaultValue={[16]}
        min={12}
        max={24}
        formatValue={(value) => `${value} px`}
        aria-valuetext={(value) => `${value} pixels`}
      />
    </Field>
    <Field label="Price range" description="Two handles, one for each end.">
      <Slider
        defaultValue={[20, 80]}
        step={5}
        thumbLabels={["Lowest price", "Highest price"]}
        formatValue={(value) => `$${value}`}
      />
    </Field>
    <Field label="Disabled">
      <Slider defaultValue={[40]} disabled />
    </Field>
  </Stack>
);
