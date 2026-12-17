import { Fieldset, RadioCard, RadioGroup } from "@puranderdua/ui";

const looks = [
  { value: "quiet", label: "Quiet", description: "Calm and neutral." },
  { value: "crisp", label: "Crisp", description: "Clear and businesslike." },
  { value: "warm", label: "Warm", description: "Soft and friendly." },
];

export const Demo = () => (
  <Fieldset legend="Starting look" description="Click anywhere on a card.">
    <RadioGroup
      defaultValue="crisp"
      className="grid gap-ds-gap-sm sm:grid-cols-3"
    >
      {looks.map(({ value, label, description }) => (
        <RadioCard
          key={value}
          value={value}
          label={label}
          description={description}
          media={
            <span className="block h-12 w-full rounded-ds-control bg-ds-surface-subtle" />
          }
        />
      ))}
    </RadioGroup>
  </Fieldset>
);
