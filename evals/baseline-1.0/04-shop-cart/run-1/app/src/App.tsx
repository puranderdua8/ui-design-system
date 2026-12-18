import { Button, Cluster, Container, Heading, Link, Sidebar, Stack, Text } from "@puranderdua/ui";
import { useEffect, useRef, useState } from "react";

import { MAX_QUANTITY, totals, type Discount, type Line } from "./basket";
import { BasketLine } from "./BasketLine";
import { initialLines } from "./books";
import { OrderSummary } from "./OrderSummary";

export const App = () => {
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [discount, setDiscount] = useState<Discount>();
  const [removed, setRemoved] = useState<{ line: Line; index: number }[]>([]);
  const undoRef = useRef<HTMLButtonElement>(null);
  const { count } = totals(lines);
  const last = removed.at(-1);

  // The Remove button disappears with its line, so move focus to Undo.
  const removals = useRef(0);
  useEffect(() => {
    if (removed.length > removals.current) undoRef.current?.focus();
    removals.current = removed.length;
  }, [removed]);

  const setQuantity = (id: string, quantity: number) =>
    setLines((all) =>
      all.map((l) => (l.book.id === id ? { ...l, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) } : l)),
    );

  const remove = (index: number) => {
    setRemoved([...removed, { line: lines[index]!, index }]);
    setLines(lines.filter((_, i) => i !== index));
  };

  const undo = () => {
    if (!last) return;
    setLines(lines.toSpliced(last.index, 0, last.line));
    setRemoved(removed.slice(0, -1));
  };

  return (
    <>
      <header className="border-b border-current/15">
        <Container size="xl" className="py-4">
          <Text variant="lead" className="font-serif font-bold">Marginalia Books</Text>
        </Container>
      </header>

      <Container as="main" size="xl" className="py-8">
        <Stack gap="lg">
          <div>
            <Heading variant="h1">Your basket</Heading>
            <Text variant="caption">{count === 1 ? "1 book" : `${count} books`}</Text>
          </div>

          <div role="status">
            {last && (
              <Cluster gap="md" align="center">
                <Text>Removed “{last.line.book.title}”.</Text>
                <Button ref={undoRef} variant="secondary" size="sm" onClick={undo}>Undo</Button>
              </Cluster>
            )}
          </div>

          {lines.length === 0 ? (
            <Stack gap="sm" align="start">
              <Heading variant="h2">Your basket is empty</Heading>
              {/* Placeholder target: the shop's catalogue page. */}
              <Link href="/" variant="inline">Browse books</Link>
            </Stack>
          ) : (
            <Sidebar
              sidebarSide="end"
              sidebarAs="div"
              gap="xl"
              sidebar={<OrderSummary lines={lines} discount={discount} onDiscount={setDiscount} />}
            >
              <h2 className="sr-only">Books in your basket</h2>
              <ul>
                {lines.map((line, index) => (
                  <BasketLine
                    key={line.book.id}
                    line={line}
                    onQuantity={(q) => setQuantity(line.book.id, q)}
                    onRemove={() => remove(index)}
                  />
                ))}
              </ul>
            </Sidebar>
          )}
        </Stack>
      </Container>
    </>
  );
};
