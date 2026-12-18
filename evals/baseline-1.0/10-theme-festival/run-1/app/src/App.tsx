import { useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Cluster,
  Container,
  Fieldset,
  Grid,
  Heading,
  RadioCard,
  RadioGroup,
  Section,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@puranderdua/ui";

import { days, festival, tickets } from "./content";

// Spelled out in full so Tailwind can find the class names.
const badgeColours = [
  "bg-(--fest-sun)",
  "bg-(--fest-sky)",
  "bg-(--fest-mint)",
  "bg-(--fest-coral)",
];

const bubbles = [
  { icon: "🚀", className: "bg-(--fest-sun) size-32 sm:size-40 text-6xl sm:text-7xl" },
  { icon: "🪐", className: "bg-(--fest-coral) size-24 sm:size-28 text-5xl mt-10 [animation-delay:-2s]" },
  { icon: "🔬", className: "bg-(--fest-mint) size-28 sm:size-32 text-5xl sm:text-6xl [animation-delay:-3.5s]" },
];

export const App = () => {
  const [ticketId, setTicketId] = useState("family");
  const ticket = tickets.find((t) => t.id === ticketId)!;

  return (
    <>
      <header>
        <Container size="lg">
          <Cluster justify="between" align="center" className="py-4">
            <Text as="span" variant="lead" className="font-bold">
              <span aria-hidden="true">✨ </span>
              {festival.name}
            </Text>
            <Cluster as="nav" gap="sm" aria-label="Page sections">
              <Button asChild variant="secondary" size="sm">
                <a href="#programme">Programme</a>
              </Button>
              <Button asChild size="sm">
                <a href="#tickets">Tickets</a>
              </Button>
            </Cluster>
          </Cluster>
        </Container>
      </header>

      <main>
        <Section tone="brand" contentWidth="lg" className="rounded-b-[3rem]">
          <Stack gap="lg" align="center" className="text-center">
            <div aria-hidden="true" className="flex items-start justify-center gap-4">
              {bubbles.map((b) => (
                <span
                  key={b.icon}
                  className={`fest-float grid place-items-center rounded-full ${b.className}`}
                >
                  {b.icon}
                </span>
              ))}
            </div>
            <Heading variant="display">
              A weekend of <span className="text-(--fest-sun)">whizz, pop</span> and wow!
            </Heading>
            <Text variant="lead">
              The {festival.name} children’s science festival. Get your hands messy, ask
              big questions and discover something new.
            </Text>
            <Cluster as="ul" justify="center" gap="sm">
              {[festival.dates, festival.venue, "Ages 3–12 and their grown-ups"].map((fact) => (
                <li key={fact} className="rounded-full bg-(--fest-sun) px-4 py-2 font-bold text-(--fest-ink)">
                  {fact}
                </li>
              ))}
            </Cluster>
            <Button asChild>
              <a href="#tickets">Pick your tickets</a>
            </Button>
          </Stack>
        </Section>

        <Section id="programme" aria-labelledby="programme-title" contentWidth="lg">
          <Stack gap="lg">
            <Stack gap="xs">
              <Heading id="programme-title" variant="h1" as="h2">What’s on</Heading>
              <Text variant="lead">Choose a day to see the fun.</Text>
            </Stack>
            <Tabs defaultValue={days[0]!.id}>
              <TabsList aria-label="Festival day">
                {days.map((day) => (
                  <TabsTrigger key={day.id} value={day.id}>{day.label}</TabsTrigger>
                ))}
              </TabsList>
              {days.map((day) => (
                <TabsContent key={day.id} value={day.id} className="pt-4">
                  <Grid as="ul" cols={2}>
                    {day.activities.map((a, i) => (
                      <Card as="li" variant="raised" key={a.title}>
                        <CardHeader className="flex-row items-center gap-4">
                          <span
                            aria-hidden="true"
                            className={`grid size-16 shrink-0 place-items-center rounded-full text-3xl ${badgeColours[i % badgeColours.length]}`}
                          >
                            {a.icon}
                          </span>
                          <div>
                            <Text variant="label" as="p" className="text-ds-accent">
                              <time>{a.time}</time> · {a.place}
                            </Text>
                            <CardTitle>{a.title}</CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Stack gap="sm" align="start">
                            <Text>{a.blurb}</Text>
                            <Text as="span" variant="label" className="rounded-full bg-ds-surface-subtle px-3 py-1">
                              {a.ages}
                            </Text>
                          </Stack>
                        </CardContent>
                      </Card>
                    ))}
                  </Grid>
                </TabsContent>
              ))}
            </Tabs>
          </Stack>
        </Section>

        <Section id="tickets" tone="subtle" aria-labelledby="tickets-title" contentWidth="lg" className="rounded-[3rem]">
          <Stack gap="lg">
            <Heading id="tickets-title" variant="h1" as="h2">Tickets</Heading>
            <Fieldset legend="Which ticket suits your crew?">
              <RadioGroup value={ticketId} onValueChange={setTicketId}>
                <Grid cols={4}>
                  {tickets.map((t) => (
                    <RadioCard
                      key={t.id}
                      value={t.id}
                      label={<span className="block pe-6 text-lg font-bold">{t.name}</span>}
                      description={
                        <>
                          <span className="my-2 block text-4xl font-bold text-ds-accent">{t.price}</span>
                          <span className="block text-base">{t.detail}</span>
                        </>
                      }
                      className="h-full"
                    />
                  ))}
                </Grid>
              </RadioGroup>
            </Fieldset>
            <Card variant="accent">
              <CardContent>
                <div role="status">
                  <Text variant="lead">
                    Your pick: <strong>{ticket.name}</strong>, {ticket.price}
                  </Text>
                </div>
                <Text>Online booking isn’t open yet. Check back soon.</Text>
              </CardContent>
            </Card>
          </Stack>
        </Section>
      </main>

      <footer>
        <Container size="lg" className="py-8 text-center">
          <Text variant="caption">
            {festival.name} · {festival.venue} · {festival.dates}
          </Text>
        </Container>
      </footer>
    </>
  );
};
