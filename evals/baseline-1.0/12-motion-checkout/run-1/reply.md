I built the order confirmation screen for a made-up shop, Fernwood Flowers. It type-checks and builds, but **I haven't seen it rendered**: the sandbox blocked headless Chrome, so the layout and animation timing still need your eyes. Run `npm run dev` and open the URL it prints.

**What's on the screen, top to bottom**
- **The celebration:** a bouquet assembles itself in about 2.5 seconds. The wrap rises, stems grow, leaves and blooms pop open, and a few petals scatter. It plays once, and people who have reduced motion turned on see the finished bouquet.
- **The confirmation:** a thank-you, the arrival day, the order number and where the receipt went.
- **Delivery details:** date and time window, recipient and address, the driver note and the card message.
- **Order summary:** the items and total paid, then an email link for changes and a "Print receipt" button.

**Design choices**
- It uses your `@puranderdua/ui` components, and I switched the theme in `src/index.css` from `base` to `nature`.
- I added the theme's fonts, Fraunces and Nunito Sans, to `index.html` from Google Fonts. Self-host them if you'd rather not call Google.

**Before you ship it**
- The order, names, address, prices (in GBP) and `hello@fernwood.example` are all placeholders. The sample data is in the `order` object at the top of `src/App.tsx`.
- The screen says a receipt was emailed and the order was paid, so make sure your checkout really does both.

The animation is in `src/Bouquet.tsx` and `src/bouquet.css`.
