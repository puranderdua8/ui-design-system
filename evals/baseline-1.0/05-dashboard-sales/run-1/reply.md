I built the dashboard in your app. It type-checks and builds, but **I haven't seen it rendered**, so layout and interactions are untested.

**What's on the page**
- **Key numbers:** revenue, orders, average order and refunded amount. Each shows the percentage change and last month's figure, and a rise in refunds is flagged as worse.
- **Revenue chart:** a running total for December against November, with hover or arrow-key readouts and a table view.
- **Recent orders:** December orders, newest first, filterable by All, Processing, Completed, Refunded or Cancelled, with a count on each and "Show more" after 10.

**Choices to check**
- **Sample data:** all orders are made up. Replace `orders` and `TODAY` in `src/data.ts` with your real data. The months (November and December) are also written into the code, so it won't roll over to January by itself.
- **Fair comparison:** December 1–18 is compared with November 1–18, not the whole of November.
- **What counts as revenue:** completed and processing orders. Refunded and cancelled ones are left out.

**To see it:** run `npm run dev` in the project folder and open the address it prints. Check the chart labels and the narrow-screen layout in particular.

**What I couldn't check**
- **Screenshot:** headless Chrome couldn't start inside the sandbox.
- **Totals:** the command to print the computed figures was blocked because it needed approval, so I haven't checked the numbers by running them.

The page uses your `@puranderdua/ui` components with the base theme. That theme names the Inter font but doesn't load it, so you may see a fallback font.
