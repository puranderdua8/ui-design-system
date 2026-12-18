/** Basket rules and money maths. All amounts are whole pence, so totals never drift. */

export type Book = {
  id: string;
  title: string;
  author: string;
  format: "Paperback" | "Hardback";
  price: number;
  /** Cover colours: background, then lettering. */
  cover: [string, string];
};

export type Line = { book: Book; quantity: number };

export const MAX_QUANTITY = 10;
export const DELIVERY_FEE = 350;
export const FREE_DELIVERY_FROM = 2500;

export type Discount = {
  code: string;
  label: string;
  minimum: number;
  amount: (subtotal: number) => number;
};

/** Demo codes. A real shop must check codes and prices on the server. */
export const DISCOUNTS: Discount[] = [
  { code: "BOOKWORM10", label: "10% off books", minimum: 0, amount: (s) => Math.round(s / 10) },
  { code: "FIVER", label: "£5 off books when you spend £30", minimum: 3000, amount: () => 500 },
];

export const findDiscount = (input: string) =>
  DISCOUNTS.find((d) => d.code === input.trim().toUpperCase());

/** A valid quantity, or `null` if the text is not a whole number. */
export const parseQuantity = (text: string): number | null => {
  if (!/^\d+$/.test(text.trim())) return null;
  return Math.min(MAX_QUANTITY, Math.max(1, Number(text)));
};

export const totals = (lines: Line[], discount?: Discount) => {
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.book.price * l.quantity, 0);
  const applies = !!discount && count > 0 && subtotal >= discount.minimum;
  const saving = applies ? Math.min(subtotal, discount.amount(subtotal)) : 0;
  // Free delivery is judged on what the customer actually pays for the books.
  const delivery = count === 0 || subtotal - saving >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { count, subtotal, saving, delivery, total: subtotal - saving + delivery, applies };
};

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
export const money = (pence: number) => gbp.format(pence / 100);
