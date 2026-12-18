import { useState } from "react";
import { Container, Heading, Stack, Text } from "@puranderdua/ui";

import type { Notifications, Profile } from "./settings/api";
import { DangerZone } from "./settings/DangerZone";
import { NotificationsSection } from "./settings/NotificationsSection";
import { ProfileSection } from "./settings/ProfileSection";

// Sample data: load the signed-in user's values here.
const PROFILE: Profile = {
  name: "Alex Morgan",
  email: "alex@example.com",
  bio: "",
  timezone: "UTC",
};

const NOTIFICATIONS: Notifications = {
  comments: true,
  mentions: true,
  productNews: false,
  frequency: "daily",
};

export const App = () => {
  // The address on the account (last saved), not the unsaved draft in the form.
  const [email, setEmail] = useState(PROFILE.email);
  const [deleted, setDeleted] = useState(false);

  if (deleted) {
    return (
      <Container as="main" size="sm" className="py-12">
        <Stack gap="sm">
          <Heading variant="h1" tabIndex={-1} ref={(heading) => heading?.focus()}>
            Account deleted
          </Heading>
          <Text>Your account has been deleted.</Text>
        </Stack>
      </Container>
    );
  }

  return (
    <Container as="main" size="sm" className="py-12">
      <Stack gap="lg">
        <Heading variant="h1">Account settings</Heading>
        <ProfileSection initial={PROFILE} onSaved={(profile) => setEmail(profile.email)} />
        <NotificationsSection initial={NOTIFICATIONS} />
        <DangerZone email={email} onDeleted={() => setDeleted(true)} />
      </Stack>
    </Container>
  );
};
