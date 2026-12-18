import {
  Banner,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Cluster,
  Container,
  Grid,
  Heading,
  Link,
  Section,
  Stack,
  Text,
} from "@puranderdua/ui";

// Product name, prices, limits and answers are placeholders: replace before launch.
const NAME = "Tallyhour";

// The sign-up page is not part of this project yet.
const signupUrl = (plan: string) => `/signup?plan=${plan}`;

const benefits = [
  {
    title: "Start a timer in one click",
    body: "Pick a client and go. Forgot to start it? Add the time afterwards in a few seconds.",
  },
  {
    title: "Turn hours into invoices",
    body: "Select a date range and get an invoice with your rates and line items already filled in.",
  },
  {
    title: "Know which clients pay off",
    body: "Compare hours and earnings by client and project, so you can price the next job with confidence.",
  },
  {
    title: "Keep billable work visible",
    body: "Mark time as billable or not and see what is still waiting to be invoiced.",
  },
  {
    title: "Stay on budget",
    body: "Set an hour budget on a project and get a warning before you run over it.",
  },
  {
    title: "Your data stays yours",
    body: "Export your time entries to CSV whenever you like, on every plan.",
  },
];

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    summary: "For trying it out or a side gig.",
    features: ["2 clients", "Unlimited time tracking", "Weekly summary", "CSV export"],
    cta: "Start for free",
  },
  {
    id: "solo",
    name: "Solo",
    price: "$9",
    period: "per month",
    summary: "For full-time freelancers.",
    features: [
      "Unlimited clients and projects",
      "Invoices from tracked time",
      "Budget warnings",
      "Earnings reports",
      "Everything in Free",
    ],
    cta: "Choose Solo",
    featured: true,
  },
  {
    id: "studio",
    name: "Studio",
    price: "$19",
    period: "per month",
    summary: "For freelancers who bring in help.",
    features: [
      "Up to 5 people",
      "A rate for each person",
      "Shared projects",
      "Time approval before invoicing",
      "Everything in Solo",
    ],
    cta: "Choose Studio",
  },
];

const faqs = [
  {
    q: "Do I need a credit card to start?",
    a: "No. The Free plan needs only an email address.",
  },
  {
    q: "Can I change or cancel my plan?",
    a: "Yes, at any time. Upgrades apply right away. Downgrades and cancellations apply at the end of the billing month.",
  },
  {
    q: "What happens to my data if I cancel?",
    a: "Your account moves to the Free plan. Your past entries stay there and you can export them to CSV.",
  },
  {
    q: "What if I forget to start the timer?",
    a: "Add the entry by hand with a start time and a duration. You can edit any entry later.",
  },
  {
    q: "Can I bill different clients at different rates?",
    a: "Yes. Set a rate for each client or project, and invoices use it automatically.",
  },
  {
    q: "Does the Studio price cover the whole team?",
    a: "Yes. It is one monthly price for up to 5 people.",
  },
];

const navLinks = [
  { href: "#benefits", label: "Benefits" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export const App = () => (
  <>
    <header>
      <Container size="lg" className="py-4">
        <Cluster justify="between" align="center" gap="md">
          <Text as="span" variant="lead">
            <strong>{NAME}</strong>
          </Text>
          <Cluster as="nav" gap="md" aria-label="Main">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} variant="standalone">
                {link.label}
              </Link>
            ))}
          </Cluster>
        </Cluster>
      </Container>
    </header>

    <main>
      <Banner as="div" tone="brand" height="tall" justify="center">
        <Stack gap="lg" align="center" className="text-center">
          <Heading variant="display" as="h1">
            Get paid for every hour you work
          </Heading>
          <Text variant="lead" className="max-w-2xl">
            {NAME} is time tracking for freelancers. Start a timer, see where your week went and
            send an invoice without rebuilding it in a spreadsheet.
          </Text>
          <Cluster justify="center" gap="md">
            <Button asChild>
              <a href={signupUrl("free")}>Start for free</a>
            </Button>
            <Button asChild variant="secondary">
              <a href="#pricing">See pricing</a>
            </Button>
          </Cluster>
        </Stack>
      </Banner>

      <Section id="benefits" aria-labelledby="benefits-title" contentWidth="lg" padding="lg">
        <Stack gap="xl">
          <Heading variant="h2" id="benefits-title" className="text-center">
            Less admin, more billable work
          </Heading>
          <Grid as="ul" cols={3} gap="lg">
            {benefits.map((benefit) => (
              <Card as="li" key={benefit.title}>
                <CardHeader>
                  <CardTitle>{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Text>{benefit.body}</Text>
                </CardContent>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Section>

      <Section
        id="pricing"
        aria-labelledby="pricing-title"
        tone="subtle"
        contentWidth="lg"
        padding="lg"
      >
        <Stack gap="xl">
          <Stack gap="sm" align="center" className="text-center">
            <Heading variant="h2" id="pricing-title">
              Simple pricing
            </Heading>
            <Text variant="lead">Start free. Upgrade when your client list grows.</Text>
          </Stack>
          <Grid as="ul" cols={3} gap="lg">
            {plans.map((plan) => (
              <Card
                as="li"
                key={plan.id}
                variant={plan.featured ? "accent" : "raised"}
                className="flex flex-col"
              >
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>
                    {plan.featured ? `Most popular. ${plan.summary}` : plan.summary}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <Stack gap="md">
                    <Text>
                      <span className="text-4xl font-bold">{plan.price}</span> {plan.period}
                    </Text>
                    <Stack as="ul" gap="sm">
                      {plan.features.map((feature) => (
                        <li key={feature}>
                          <Text as="span">
                            <span aria-hidden="true">✓ </span>
                            {feature}
                          </Text>
                        </li>
                      ))}
                    </Stack>
                  </Stack>
                </CardContent>
                <CardFooter>
                  <Button
                    asChild
                    variant={plan.featured ? "primary" : "secondary"}
                    className="w-full"
                  >
                    <a href={signupUrl(plan.id)}>{plan.cta}</a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </Grid>
        </Stack>
      </Section>

      <Section id="faq" aria-labelledby="faq-title" contentWidth="md" padding="lg">
        <Stack gap="lg">
          <Heading variant="h2" id="faq-title" className="text-center">
            Common questions
          </Heading>
          <Stack gap="sm">
            {faqs.map((faq) => (
              <Card key={faq.q}>
                <CardContent>
                  <details>
                    <summary className="ds-focus-ring cursor-pointer">
                      <Text as="span" variant="lead">
                        {faq.q}
                      </Text>
                    </summary>
                    <Text className="mt-3">{faq.a}</Text>
                  </details>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Stack>
      </Section>

      <Section aria-labelledby="cta-title" tone="inverse" contentWidth="md" padding="lg">
        <Stack gap="md" align="center" className="text-center">
          <Heading variant="h2" id="cta-title">
            Track your next hour
          </Heading>
          <Text variant="lead">Free for up to 2 clients. No credit card needed.</Text>
          <Button asChild>
            <a href={signupUrl("free")}>Start for free</a>
          </Button>
        </Stack>
      </Section>
    </main>

    <footer>
      <Container size="lg" className="py-6">
        <Text variant="caption">
          © {new Date().getFullYear()} {NAME}
        </Text>
      </Container>
    </footer>
  </>
);
