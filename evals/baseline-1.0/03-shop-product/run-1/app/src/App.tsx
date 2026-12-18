import {
  Button, Cluster, Container, Field, Fieldset, Heading, Link, RadioCard, RadioGroup,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Split, Stack, Text,
} from "@puranderdua/ui";
import { useState } from "react";

import { Basket, lineKey, type Line } from "./product/Basket";
import { colours, formatPrice, isSoldOut, maxPerLine, sizes, type ColourId, type SizeId } from "./product/data";
import { Details } from "./product/Details";
import { Gallery } from "./product/Gallery";

export const App = () => {
  const [colourId, setColourId] = useState<ColourId>("moss");
  const [sizeId, setSizeId] = useState<SizeId>("18");
  const [quantity, setQuantity] = useState(1);
  const [lines, setLines] = useState<Line[]>([]);
  const [message, setMessage] = useState("");

  const colour = colours.find((c) => c.id === colourId)!;
  const size = sizes.find((s) => s.id === sizeId)!;
  const soldOut = isSoldOut(colourId, sizeId);
  const key = lineKey({ colour: colourId, size: sizeId });
  const inBasket = lines.find((line) => lineKey(line) === key)?.quantity ?? 0;
  const room = maxPerLine - inBasket;
  const unavailable = soldOut || room === 0;
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  // Never offer more than the basket can still take.
  const chosen = Math.min(quantity, Math.max(room, 1));

  const add = () => {
    setLines((current) =>
      inBasket
        ? current.map((line) => (lineKey(line) === key ? { ...line, quantity: line.quantity + chosen } : line))
        : [...current, { colour: colourId, size: sizeId, quantity: chosen }],
    );
    setMessage(`Added ${chosen} × ${colour.name}, ${size.name} to your basket.`);
    setQuantity(1);
  };

  const remove = (removed: string) => {
    setLines((current) => current.filter((line) => lineKey(line) !== removed));
    setMessage("");
    // The pressed button is about to disappear, so keep focus in the basket.
    document.getElementById("basket")?.focus();
  };

  return (
    <>
      <header className="border-b border-ds-border">
        <Container size="xl" className="py-4">
          <Cluster justify="between" align="center">
            <Text variant="label">Northbound Supply</Text>
            <Link href="#basket" variant="standalone">Basket ({count})</Link>
          </Cluster>
        </Container>
      </header>

      <Container as="main" size="xl" className="py-8">
        <Stack gap="xl">
          <Split gap="xl" align="start">
            <Gallery colour={colour} />

            <Stack gap="lg">
              <Stack gap="xs">
                <Heading as="h1" variant="h1">Fernway Daypack</Heading>
                <Text variant="lead">{formatPrice(size.price)}</Text>
                <Text variant="caption">Including VAT</Text>
              </Stack>

              <Fieldset legend={`Colour: ${colour.name}`}>
                <RadioGroup
                  value={colourId}
                  // A confirmation belongs to the choice it was made for, so clear it.
                  onValueChange={(value) => { setColourId(value as ColourId); setMessage(""); }}
                  className="grid grid-cols-4 gap-2"
                >
                  {colours.map((c) => (
                    <RadioCard
                      key={c.id}
                      value={c.id}
                      label={c.name}
                      media={<span className="block h-8 w-full rounded-ds-control" style={{ background: c.body }} />}
                    />
                  ))}
                </RadioGroup>
              </Fieldset>

              <Fieldset legend="Size">
                <RadioGroup
                  value={sizeId}
                  onValueChange={(value) => { setSizeId(value as SizeId); setMessage(""); }}
                  className="grid grid-cols-2 gap-2"
                >
                  {sizes.map((s) => (
                    <RadioCard
                      key={s.id}
                      value={s.id}
                      label={s.name}
                      description={isSoldOut(colourId, s.id) ? `Sold out in ${colour.name}` : `Fits a ${s.fits}`}
                    />
                  ))}
                </RadioGroup>
              </Fieldset>

              <Field label="Quantity">
                <Select
                  value={String(chosen)}
                  onValueChange={(value) => { setQuantity(Number(value)); setMessage(""); }}
                  disabled={unavailable}
                >
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: Math.max(room, 1) }, (_, i) => String(i + 1)).map((n) => (
                      <SelectItem key={n} value={n}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Stack gap="sm">
                <Button className="w-full" disabled={unavailable} onClick={add}>
                  {soldOut ? "Sold out" : room === 0 ? `Limit of ${maxPerLine} reached` : "Add to basket"}
                </Button>
                <Text variant="caption" role="status">{message}</Text>
              </Stack>
            </Stack>
          </Split>

          <Details size={size} />

          <Basket lines={lines} onRemove={remove} />
        </Stack>
      </Container>
    </>
  );
};
