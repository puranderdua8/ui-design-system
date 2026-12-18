import { Container, Heading, Stack } from "@puranderdua/ui";

import { SignUpForm } from "./signup/SignUpForm";

export const App = () => {
  return (
    <Container as="main" size="sm" className="py-8">
      <Stack gap="lg">
        <Heading variant="h1">Join the gym</Heading>
        <SignUpForm />
      </Stack>
    </Container>
  );
};
