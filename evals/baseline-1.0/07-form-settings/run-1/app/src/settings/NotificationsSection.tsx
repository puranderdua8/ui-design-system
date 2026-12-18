import type { FormEvent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  Fieldset,
  RadioGroup,
  RadioGroupItem,
  Stack,
} from "@puranderdua/ui";

import { type Notifications, saveNotifications } from "./api";
import { SaveFooter } from "./SaveFooter";
import { useSaveForm } from "./useSaveForm";

const TOPICS = [
  { key: "comments", label: "Comments", description: "Replies to things you posted." },
  { key: "mentions", label: "Mentions", description: "When someone mentions you." },
  { key: "productNews", label: "Product news", description: "New features and announcements." },
] as const;

const FREQUENCIES = [
  { value: "instant", label: "As it happens" },
  { value: "daily", label: "Daily summary" },
  { value: "weekly", label: "Weekly summary" },
] as const;

export const NotificationsSection = ({ initial }: { initial: Notifications }) => {
  const { values, set, submit, message, saving, dirty } = useSaveForm(initial, saveNotifications);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  return (
    <Card as="section" aria-labelledby="notifications-title">
      <CardHeader>
        <CardTitle as="h2" id="notifications-title">
          Notifications
        </CardTitle>
        <CardDescription>Choose what we email you about.</CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent>
          <Stack gap="lg">
            <Fieldset legend="Email me about">
              <Stack gap="sm">
                {TOPICS.map((topic) => (
                  <Field
                    key={topic.key}
                    layout="inline"
                    label={topic.label}
                    description={topic.description}
                  >
                    <Checkbox
                      checked={values[topic.key]}
                      onCheckedChange={(checked) => set(topic.key, checked === true)}
                    />
                  </Field>
                ))}
              </Stack>
            </Fieldset>
            <Fieldset legend="How often">
              <RadioGroup
                value={values.frequency}
                onValueChange={(value) => set("frequency", value as Notifications["frequency"])}
              >
                {FREQUENCIES.map((option) => (
                  <Field key={option.value} layout="inline" label={option.label}>
                    <RadioGroupItem value={option.value} />
                  </Field>
                ))}
              </RadioGroup>
            </Fieldset>
          </Stack>
        </CardContent>
        <SaveFooter label="Save preferences" message={message} saving={saving} dirty={dirty} />
      </form>
    </Card>
  );
};
