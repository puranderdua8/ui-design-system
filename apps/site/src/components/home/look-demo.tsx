"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Cluster,
  Field,
  Fieldset,
  Grid,
  Input,
  Label,
  RadioCard,
  RadioGroup,
  Stack,
  Text,
  ThemeScope,
} from "@puranderdua/ui";
import type { builderContent } from "@/content/builder";
import { loadLook, themeNames, type Look, type ThemeName } from "@/lib/theme";

type LookDemoProps = {
  // Passed by the server page, so the home page does not ship the whole content file.
  text: (typeof builderContent)["home"]["demo"];
  looks: readonly { name: string; hint: string }[];
};

const noopSubscribe = () => () => {};

/**
 * The home page's live example (spec 4.2, S63). The choice is local: it never changes
 * the look stored for the component examples, and the chrome stays Base (D-128).
 */
export const LookDemo = ({ text, looks }: LookDemoProps) => {
  const [chosen, setChosen] = useState<ThemeName>("base");
  const [look, setLook] = useState<Look>({ name: "base", vars: {} });
  const [failed, setFailed] = useState(false);
  // Only the latest choice may apply: a slow load must not undo a later one.
  const latest = useRef<ThemeName>("base");
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const choose = async (name: ThemeName) => {
    latest.current = name;
    setChosen(name);
    setFailed(false);
    try {
      const next = await loadLook(name);
      if (latest.current === name) setLook(next);
    } catch {
      if (latest.current === name) setFailed(true);
    }
  };

  return (
    <Stack gap="md" data-hydrated={hydrated}>
      <Fieldset legend={text.choose}>
        <RadioGroup
          value={chosen}
          onValueChange={(next) => void choose(next as ThemeName)}
        >
          <Grid minItemWidth="sm" gap="sm">
            {themeNames.map((name, index) => (
              <RadioCard
                key={name}
                value={name}
                label={looks[index]!.name}
                description={looks[index]!.hint}
              />
            ))}
          </Grid>
        </RadioGroup>
      </Fieldset>
      {failed ? <Text role="alert">{text.failed}</Text> : null}
      <ThemeScope
        theme={look.name}
        vars={look.vars}
        data-testid="look-demo"
        className="rounded-ds-card bg-ds-canvas font-ds-body text-ds-text"
      >
        <Card>
          <CardHeader>
            <CardTitle as="h3">{text.sampleTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap="md">
              <Text>{text.sampleText}</Text>
              <Field label={text.fieldLabel}>
                <Input type="text" autoComplete="off" />
              </Field>
              <div className="flex items-center gap-ds-gap-sm">
                <Checkbox id="demo-reminder" />
                <Label htmlFor="demo-reminder">{text.checkbox}</Label>
              </div>
              <Cluster gap="sm">
                <Button>{text.button}</Button>
                <Button variant="secondary">{text.secondButton}</Button>
              </Cluster>
            </Stack>
          </CardContent>
        </Card>
      </ThemeScope>
    </Stack>
  );
};
