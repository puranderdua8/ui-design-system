import { Button, Cluster, Heading, Input, Text } from "@puranderdua/ui";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { MAX_QUANTITY, money, parseQuantity, type Line } from "./basket";

type Props = {
  line: Line;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
};

export const BasketLine = ({ line: { book, quantity }, onQuantity, onRemove }: Props) => {
  // Text being typed; `null` means "show the real quantity".
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    const next = draft === null ? null : parseQuantity(draft);
    if (next !== null) onQuantity(next);
    setDraft(null);
  };
  const step = (by: number) => {
    setDraft(null);
    onQuantity(quantity + by);
  };

  return (
    <li className="flex gap-4 border-b border-current/15 py-6">
      <div
        aria-hidden="true"
        className="flex h-32 w-22 shrink-0 flex-col justify-between rounded-r-md border-l-4 border-black/25 p-2 shadow-md"
        style={{ backgroundColor: book.cover[0], color: book.cover[1] }}
      >
        <span className="font-serif text-xs leading-tight font-bold">{book.title}</span>
        <span className="text-[0.6rem] uppercase">{book.author}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap justify-between gap-x-4">
          <div>
            <Heading as="h3" variant="h3">{book.title}</Heading>
            <Text variant="caption">
              {book.author} · {book.format} · {money(book.price)} each
            </Text>
          </div>
          <Text variant="label" className="tabular-nums">{money(book.price * quantity)}</Text>
        </div>

        <Cluster gap="md" justify="between" align="center">
          <div role="group" aria-label={`Quantity of ${book.title}`} className="flex items-center gap-1">
            <Button variant="secondary" size="sm" aria-label={`One fewer of ${book.title}`} disabled={quantity <= 1} onClick={() => step(-1)}>
              <Minus aria-hidden="true" className="size-4" />
            </Button>
            <Input
              size="sm"
              inputMode="numeric"
              aria-label={`Number of copies of ${book.title}`}
              className="w-14 text-center tabular-nums"
              value={draft ?? String(quantity)}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => e.key === "Enter" && commit()}
            />
            <Button variant="secondary" size="sm" aria-label={`One more of ${book.title}`} disabled={quantity >= MAX_QUANTITY} onClick={() => step(1)}>
              <Plus aria-hidden="true" className="size-4" />
            </Button>
          </div>
          <Button variant="secondary" size="sm" aria-label={`Remove ${book.title}`} onClick={onRemove}>
            <Trash2 aria-hidden="true" className="size-4" />
            Remove
          </Button>
        </Cluster>
        {quantity >= MAX_QUANTITY && (
          <Text variant="caption">You can order up to {MAX_QUANTITY} copies of a book.</Text>
        )}
      </div>
    </li>
  );
};
