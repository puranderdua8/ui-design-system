import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Grid,
  Heading,
  Section,
  Stack,
  Text,
} from "@puranderdua/ui";

import { PullBack } from "./PullBack";

const exhibits = [
  {
    hall: "Hall 1",
    title: "Low Orbit",
    body: "Step inside a station module and see how a crew sleeps, eats and works while circling Earth about every 90 minutes.",
  },
  {
    hall: "Hall 2",
    title: "The Moon",
    body: "Follow the route from launch pad to lunar dust, then try setting a lander down yourself.",
  },
  {
    hall: "Hall 3",
    title: "The Long Voyagers",
    body: "Meet the robotic probes that go where people cannot, and hear how their faint signals reach home.",
  },
];

export const App = () => (
  <main>
    <Section
      tone="inverse"
      className="py-0"
      aria-label="A journey away from Earth"
    >
      <PullBack />
    </Section>
    <Section id="exhibits" contentWidth="lg" aria-labelledby="exhibits-title">
      <Stack gap="xl">
        <Stack gap="sm">
          <Heading variant="h1" as="h2" id="exhibits-title">
            Now walk the distance
          </Heading>
          <Text variant="lead">
            Three halls take you outward, one step farther each time.
          </Text>
        </Stack>
        <Grid cols={3} gap="lg">
          {exhibits.map(({ hall, title, body }) => (
            <Card key={title} as="article">
              <CardHeader>
                <Text variant="label" className="text-ds-accent">
                  {hall}
                </Text>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Grid>
      </Stack>
    </Section>
  </main>
);
