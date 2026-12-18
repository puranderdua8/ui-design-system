import NextLink from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Grid,
  Heading,
  Stack,
  Text,
} from "@puranderdua/ui";
import { LookDemo } from "@/components/home/look-demo";
import { builderContent } from "@/content/builder";

const { home, steps } = builderContent;
const looks = steps.find((step) => step.id === "start")!.groups[0]!.choices;

const Home = () => (
  <main id="main" tabIndex={-1} className="py-ds-section-md">
    <Container size="md">
      <Stack gap="xl">
        <Stack gap="lg">
          <Heading
            as="h1"
            variant="display"
            className="text-balance break-words"
          >
            {home.title}
          </Heading>
          <Text variant="lead">{home.lead}</Text>
          <div>
            <Button variant="primary" asChild>
              <NextLink href="/build/start">{home.start}</NextLink>
            </Button>
          </div>
        </Stack>

        <Stack as="section" gap="md">
          <Heading as="h2" variant="h2">
            {home.demo.title}
          </Heading>
          <LookDemo text={home.demo} looks={looks} />
        </Stack>

        <Stack as="section" gap="md">
          <Heading as="h2" variant="h2">
            {home.how.title}
          </Heading>
          <Stack as="ol" gap="md">
            {home.how.steps.map((step, index) => (
              <li key={step.name}>
                <Heading as="h3" variant="h3">
                  {index + 1}. {step.name}
                </Heading>
                <Text>{step.text}</Text>
              </li>
            ))}
          </Stack>
        </Stack>

        <Stack as="section" gap="md">
          <Heading as="h2" variant="h2">
            {home.leave.title}
          </Heading>
          <ul className="list-disc pl-6">
            {home.leave.items.map((item) => (
              <li key={item}>
                <Text>{item}</Text>
              </li>
            ))}
          </ul>
          <Text variant="caption" className="text-ds-text-muted">
            {home.leave.note}
          </Text>
        </Stack>

        <Stack as="section" gap="md">
          <Heading as="h2" variant="h2">
            {home.who.title}
          </Heading>
          <Grid minItemWidth="sm" gap="md">
            {home.who.people.map((person) => (
              <Card key={person.name}>
                <CardHeader>
                  <CardTitle as="h3">{person.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text>{person.text}</Text>
                </CardContent>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Stack>
    </Container>
  </main>
);

export default Home;
