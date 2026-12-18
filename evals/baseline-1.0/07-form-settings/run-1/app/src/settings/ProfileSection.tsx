import { type FormEvent, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Stack,
} from "@puranderdua/ui";

import { type Profile, saveProfile } from "./api";
import { SaveFooter } from "./SaveFooter";
import { useSaveForm } from "./useSaveForm";

const BIO_LIMIT = 160;

const TIMEZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/New_York",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
];

type ProfileSectionProps = {
  initial: Profile;
  onSaved: (profile: Profile) => void;
};

export const ProfileSection = ({ initial, onSaved }: ProfileSectionProps) => {
  const { values, set, submit, message, saving, dirty } = useSaveForm(initial, async (profile) => {
    await saveProfile(profile);
    onSaved(profile);
  });
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const nameError = values.name.trim() ? undefined : "Enter your name.";
  const emailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
    ? undefined
    : "Enter an email address like name@example.com.";

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (nameError) return nameRef.current?.focus();
    if (emailError) return emailRef.current?.focus();
    void submit();
  };

  return (
    <Card as="section" aria-labelledby="profile-title">
      <CardHeader>
        <CardTitle as="h2" id="profile-title">
          Profile
        </CardTitle>
        <CardDescription>How you appear to other people.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={onSubmit}>
        <CardContent>
          <Stack gap="md">
            <Field label="Name" required error={submitted ? nameError : undefined}>
              <Input
                ref={nameRef}
                autoComplete="name"
                value={values.name}
                onChange={(event) => set("name", event.target.value)}
              />
            </Field>
            <Field label="Email" required error={submitted ? emailError : undefined}>
              <Input
                ref={emailRef}
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(event) => set("email", event.target.value)}
              />
            </Field>
            <Field label="Bio" description={`${values.bio.length} of ${BIO_LIMIT} characters`}>
              <Input
                maxLength={BIO_LIMIT}
                value={values.bio}
                onChange={(event) => set("bio", event.target.value)}
              />
            </Field>
            <Field label="Time zone">
              <Select value={values.timezone} onValueChange={(value) => set("timezone", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((zone) => (
                    <SelectItem key={zone} value={zone}>
                      {zone.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </Stack>
        </CardContent>
        <SaveFooter label="Save profile" message={message} saving={saving} dirty={dirty} />
      </form>
    </Card>
  );
};
