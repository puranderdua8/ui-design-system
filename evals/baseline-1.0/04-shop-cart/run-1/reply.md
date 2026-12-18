I've built the basket page. People can change quantities with − and + or by typing a number, remove books (with Undo), apply a discount code, and see the total before paying. It uses your `@puranderdua/ui` components with the base theme.

The type check and build pass. I also clicked through the built page in a headless browser at desktop and 375px phone widths. The totals were right at each step, there was no sideways scrolling and no console errors. Run `npm run dev` to see it.

**I made these up, so change them to suit your shop:**

| Item | What I chose |
|---|---|
| Shop and books | "Marginalia Books", with three invented titles in `src/books.ts` |
| Currency | Pounds sterling |
| Delivery | £3.50, free when books come to £25 or more after any discount |
| Quantity limit | 10 copies of each book |
| Code `BOOKWORM10` | 10% off books |
| Code `FIVER` | £5 off when books come to £30 or more |

If the basket drops below £30, `FIVER` stays entered but isn't taken off, and the page says how much more is needed.

**Not connected yet:**
- **Payment:** "Continue to payment" only shows a message saying nothing has been charged.
- **Saving the basket:** refreshing the page resets it to the three sample books.
- **Server checks:** codes and prices are worked out in the browser. Before taking real money, your server needs to check both.
- **Links:** "Browse books" on the empty basket points to `/` for now.
