import { Card, CardContent, CardHeader, CardTitle, Container, Grid, Heading, Stack, Text } from "@puranderdua/ui";

import { money, roundMoney, summarize, TODAY } from "./data";
import { OrderList } from "./OrderList";
import { RevenueChart } from "./RevenueChart";

const now = summarize(12);
const before = summarize(11);

const metrics = [
  { label: "Revenue", key: "revenue", format: roundMoney, upIsGood: true },
  { label: "Orders", key: "orders", format: String, upIsGood: true },
  { label: "Average order", key: "average", format: money, upIsGood: true },
  { label: "Refunded", key: "refunds", format: roundMoney, upIsGood: false },
] as const;

const Change = ({ value, base, upIsGood }: { value: number; base: number; upIsGood: boolean }) => {
  if (!base) return <Text variant="caption">No earlier figure to compare</Text>;
  const percent = Math.round(((value - base) / base) * 1000) / 10;
  if (percent === 0) return <Text variant="caption">No change</Text>;
  const good = percent > 0 === upIsGood;
  return (
    <Text variant="caption">
      <strong className={good ? "text-ds-text" : "text-ds-danger-fg"}>
        <span aria-hidden="true">{percent > 0 ? "▲" : "▼"}</span> {percent > 0 ? "Up" : "Down"} {Math.abs(percent)}%
        {good ? "" : " (worse)"}
      </strong>
    </Text>
  );
};

export const App = () => (
  <main className="py-8">
    <Container size="lg">
      <Stack gap="lg">
        <header>
          <Heading variant="h1">Sales, December 2026</Heading>
          <Text variant="caption">
            December 1–{TODAY} compared with November 1–{TODAY}. Sample data.
          </Text>
        </header>

        <Grid as="ul" cols={4} gap="md" aria-label="Key numbers">
          {metrics.map((m) => (
            <Card as="li" key={m.key}>
              <CardContent className="flex flex-col gap-1">
                <Text variant="label">{m.label}</Text>
                <p className="text-ds-h2 font-ds-heading">{m.format(now[m.key])}</p>
                <Change value={now[m.key]} base={before[m.key]} upIsGood={m.upIsGood} />
                <Text variant="caption">was {m.format(before[m.key])}</Text>
              </CardContent>
            </Card>
          ))}
        </Grid>

        <Card as="section" aria-labelledby="chart-title">
          <CardHeader>
            <CardTitle as="h2" id="chart-title">Revenue so far</CardTitle>
            <Text variant="caption">Running total by day of month. Refunded and cancelled orders are not counted.</Text>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>

        <OrderList />
      </Stack>
    </Container>
  </main>
);
