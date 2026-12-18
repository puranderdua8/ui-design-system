import { Button, Card, CardContent, Cluster, Heading, Stack, Text } from "@puranderdua/ui";

import { colours, formatPrice, sizes, type ColourId, type SizeId } from "./data";

export type Line = { colour: ColourId; size: SizeId; quantity: number };

export const lineKey = (line: Pick<Line, "colour" | "size">) => `${line.colour}-${line.size}`;

export const Basket = ({ lines, onRemove }: { lines: Line[]; onRemove: (key: string) => void }) => {
  const priced = lines.map((line) => {
    const colour = colours.find((c) => c.id === line.colour)!;
    const size = sizes.find((s) => s.id === line.size)!;
    return { ...line, name: `${colour.name}, ${size.name}`, total: size.price * line.quantity };
  });
  const subtotal = priced.reduce((sum, line) => sum + line.total, 0);

  return (
    <Card as="section" id="basket" aria-labelledby="basket-title" tabIndex={-1}>
      <CardContent className="pt-6">
        <Stack gap="md">
          <Heading as="h2" variant="h3" id="basket-title">Your basket</Heading>
          {priced.length === 0 ? (
            <Text>Your basket is empty.</Text>
          ) : (
            <>
              <Stack as="ul" gap="sm">
                {priced.map((line) => (
                  <li key={lineKey(line)}>
                    <Cluster justify="between" align="center">
                      <Text>Fernway Daypack ({line.name}) × {line.quantity}</Text>
                      <Cluster gap="md" align="center">
                        <Text>{formatPrice(line.total)}</Text>
                        <Button variant="secondary" size="sm" aria-label={`Remove ${line.name}`} onClick={() => onRemove(lineKey(line))}>
                          Remove
                        </Button>
                      </Cluster>
                    </Cluster>
                  </li>
                ))}
              </Stack>
              <Text variant="lead">Subtotal {formatPrice(subtotal)}</Text>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
