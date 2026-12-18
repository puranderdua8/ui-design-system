// Sample data. Replace `orders` and `TODAY` with your own source.
export type Status = "completed" | "processing" | "refunded" | "cancelled";

export type Order = {
  id: string;
  month: 11 | 12;
  day: number;
  customer: string;
  items: number;
  /** Cents, so sums stay exact. */
  total: number;
  status: Status;
};

export const TODAY = 18; // December 18, 2026

const customers = [
  "Maya Patel", "Jonah Brooks", "Elena Rossi", "Sam Okafor", "Priya Nair",
  "Lucas Meyer", "Hana Kim", "Diego Alvarez", "Nora Lindqvist", "Omar Haddad",
  "Grace Chen", "Theo Martin",
];

// Seeded generator: the same orders on every load.
let seed = 42;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

const generate = (): Order[] => {
  const result: Order[] = [];
  let n = 1000;
  for (const month of [11, 12] as const) {
    const lastDay = month === 11 ? 30 : TODAY;
    for (let day = 1; day <= lastDay; day++) {
      const count = 3 + Math.floor(random() * (month === 12 ? 6 : 5));
      for (let i = 0; i < count; i++) {
        const r = random();
        const open = month === 12 && day > TODAY - 3;
        const status: Status =
          r < 0.04 ? "refunded" : r < 0.08 ? "cancelled" : open && r < 0.7 ? "processing" : "completed";
        result.push({
          id: `#${++n}`,
          month,
          day,
          customer: customers[Math.floor(random() * customers.length)]!,
          items: 1 + Math.floor(random() * 5),
          total: 1800 + Math.floor(random() * 16000),
          status,
        });
      }
    }
  }
  return result;
};

export const orders = generate();

/** Refunded and cancelled orders earn nothing. */
export const isSale = (o: Order) => o.status === "completed" || o.status === "processing";

const sum = (list: Order[]) => list.reduce((total, o) => total + o.total, 0);

/** Totals for days 1..TODAY of a month, so both months cover the same span. */
export const summarize = (month: 11 | 12) => {
  const period = orders.filter((o) => o.month === month && o.day <= TODAY);
  const sales = period.filter(isSale);
  const revenue = sum(sales);
  return {
    revenue,
    orders: sales.length,
    average: sales.length ? revenue / sales.length : 0,
    refunds: sum(period.filter((o) => o.status === "refunded")),
  };
};

/** Running revenue at the end of each day, 1..lastDay. */
export const cumulative = (month: 11 | 12, lastDay: number) => {
  let running = 0;
  return Array.from({ length: lastDay }, (_, i) => {
    running += sum(orders.filter((o) => o.month === month && o.day === i + 1 && isSale(o)));
    return running;
  });
};

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const money = (cents: number) => currency.format(cents / 100);
export const roundMoney = (cents: number) => whole.format(cents / 100);
