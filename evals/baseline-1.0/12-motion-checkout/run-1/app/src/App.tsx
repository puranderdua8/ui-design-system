import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Cluster,
  Container,
  Link,
  Section,
  Stack,
  Text,
  Heading,
} from "@puranderdua/ui";

import { Bouquet } from "./Bouquet";

// Sample order. Replace with the real one from your checkout.
const order = {
  number: "FW-20481",
  buyer: "Sam",
  email: "sam@example.com",
  delivery: {
    date: "2026-12-19",
    day: "Saturday, 19 December",
    window: "Between 10 am and 1 pm",
    recipient: "Maya Fernandes",
    address: ["14 Juniper Lane, Flat 2", "Bristol BS6 5QA"],
    instructions: "Ring the top bell. If nobody answers, leave with the neighbour at number 16.",
    message: "Happy birthday, Maya! Wish I could be there to see your face. Love, Sam",
  },
  items: [
    { name: "Winter Ember bouquet, large", price: 48 },
    { name: "Recycled glass vase", price: 12 },
    { name: "Saturday delivery", price: 6.5 },
  ],
};

const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const total = order.items.reduce((sum, item) => sum + item.price, 0);

export const App = () => (
  <main className="min-h-svh bg-ds-surface-subtle font-ds-body text-ds-text">
    <Section tone="canvas" padding="sm" contentWidth="sm" aria-labelledby="confirmation-title">
      <Stack gap="md" align="center" className="text-center">
        <Text variant="label" className="text-ds-accent">
          Fernwood Flowers
        </Text>
        <Bouquet />
        <Heading variant="h1" id="confirmation-title">
          Thank you, {order.buyer}. Your order is in.
        </Heading>
        <Text variant="lead" className="text-ds-text-muted">
          {order.delivery.recipient.split(" ")[0]}’s flowers arrive on {order.delivery.day}.
        </Text>
        <Text variant="label">
          Order {order.number} · Receipt sent to {order.email}
        </Text>
      </Stack>
    </Section>

    <Container size="sm" className="py-ds-section-sm">
      <Stack gap="lg">
        <Card as="section" variant="raised" aria-labelledby="delivery-title">
          <CardHeader>
            <CardTitle as="h2" id="delivery-title">
              Delivery details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-ds-gap-lg sm:grid-cols-2">
              <Term label="When">
                <time dateTime={order.delivery.date}>{order.delivery.day}</time>
                <br />
                {order.delivery.window}
              </Term>
              <Term label="Deliver to">
                <address className="not-italic">
                  {order.delivery.recipient}
                  {order.delivery.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </Term>
              <Term label="Note for the driver" wide>
                {order.delivery.instructions}
              </Term>
              <Term label="Your card message" wide>
                <blockquote className="border-l-2 border-ds-accent-border pl-4 font-ds-heading italic">
                  {order.delivery.message}
                </blockquote>
              </Term>
            </dl>
          </CardContent>
        </Card>

        <Card as="section" aria-labelledby="summary-title" className="bg-ds-surface-raised">
          <CardHeader>
            <CardTitle as="h2" id="summary-title">
              Order summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-ds-gap-xs">
              {order.items.map((item) => (
                <li key={item.name} className="flex justify-between gap-ds-gap-md">
                  <span>{item.name}</span>
                  <span className="tabular-nums">{money.format(item.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t border-ds-border pt-4 font-bold">
              <span>Total paid</span>
              <span className="tabular-nums">{money.format(total)}</span>
            </p>
          </CardContent>
        </Card>

        <Cluster gap="md" justify="between" align="center" className="print:hidden">
          <Text>
            Need to change something? <Link href={`mailto:hello@fernwood.example?subject=Order%20${order.number}`}>Email the shop</Link>
          </Text>
          <Button variant="secondary" onClick={() => window.print()}>
            Print receipt
          </Button>
        </Cluster>
      </Stack>
    </Container>
  </main>
);

function Term({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="ds-type-label text-ds-text-muted">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
