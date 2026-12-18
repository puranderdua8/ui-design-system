import { Button, Card, CardContent, CardHeader, CardTitle, Cluster, Field, Input, Text } from "@puranderdua/ui";
import { useState, type FormEvent } from "react";

import { findDiscount, FREE_DELIVERY_FROM, money, totals, type Discount, type Line } from "./basket";

type Props = {
  lines: Line[];
  discount: Discount | undefined;
  onDiscount: (discount: Discount | undefined) => void;
};

const Row = ({ term, value }: { term: string; value: string }) => (
  <div className="flex justify-between gap-4">
    <dt>{term}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);

export const OrderSummary = ({ lines, discount, onDiscount }: Props) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [checkoutNote, setCheckoutNote] = useState(false);
  const { count, subtotal, saving, delivery, total, applies } = totals(lines, discount);

  const apply = (event: FormEvent) => {
    event.preventDefault();
    const found = findDiscount(code);
    if (!found) {
      setError(code.trim() ? "We don’t recognise that code. Check the spelling and try again." : "Enter a discount code.");
      return;
    }
    onDiscount(found);
    setError(undefined);
    setCode("");
  };

  return (
    <Card as="section" variant="raised" aria-labelledby="summary-title">
      <CardHeader>
        <CardTitle as="h2" id="summary-title">Order summary</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <form onSubmit={apply} noValidate>
          <Field label="Discount code" error={error}>
            <Input
              value={code}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(e) => {
                setCode(e.target.value);
                setError(undefined);
              }}
            />
          </Field>
          <Button type="submit" variant="secondary" size="sm" className="mt-2">Apply code</Button>
        </form>

        <div role="status">
          {discount && (
            <Cluster gap="sm" justify="between" align="center">
              <Text variant="caption">
                <strong>{discount.code}</strong>:{" "}
                {applies
                  ? `${discount.label}, applied.`
                  : `not applied. Add ${money(discount.minimum - subtotal)} more in books to use it.`}
              </Text>
              <Button variant="secondary" size="sm" aria-label={`Remove code ${discount.code}`} onClick={() => onDiscount(undefined)}>
                Remove code
              </Button>
            </Cluster>
          )}
        </div>

        <dl className="flex flex-col gap-2">
          <Row term={`Books (${count})`} value={money(subtotal)} />
          {saving > 0 && <Row term="Discount" value={`−${money(saving)}`} />}
          <Row term="Delivery" value={delivery ? money(delivery) : "Free"} />
          <div className="mt-2 flex justify-between gap-4 border-t border-current/20 pt-3 text-xl font-bold">
            <dt>Total to pay</dt>
            <dd className="tabular-nums">{money(total)}</dd>
          </div>
        </dl>

        {delivery > 0 && (
          <Text variant="caption">
            Spend {money(FREE_DELIVERY_FROM - (subtotal - saving))} more on books for free delivery.
          </Text>
        )}

        <Button variant="primary" onClick={() => setCheckoutNote(true)}>Continue to payment</Button>
        <div role="status">
          {checkoutNote && <Text variant="caption">This is a demo: payment isn’t connected yet, so nothing has been charged.</Text>}
        </div>
      </CardContent>
    </Card>
  );
};
