I've built the product page for an invented backpack, the **Fernway Daypack**, from a made-up shop, Northbound Supply. It type-checks and builds, but **I haven't seen it in a browser**, so neither the layout nor the clicking has been tested. Run `npm run dev` to try it.

**What's on the page**
- **Photos:** a large image with four thumbnails (front, side, back, open), which change with the colour. These are simple drawings standing in for real photography.
- **Price:** £89 for 18 L and £109 for 26 L, including VAT.
- **Choices:** four colours, two sizes and a quantity. Moss in 26 L is marked sold out so you can see that state.
- **Basket:** adding updates the count in the header and shows a confirmation. A basket section at the bottom lists the items, the subtotal and a remove button, with a limit of five per colour and size.
- **Details:** tabs for About, Specs, and Delivery and returns.

It uses your `@puranderdua/ui` components with the `base` theme. The page code is in `src/App.tsx` and `src/product/`. I also changed the page title, and set `src/index.css` so Tailwind no longer scans old build output.

**Before using it for real**
- **Placeholder content:** the product description, specifications, prices, delivery terms and guarantee are all made up.
- **Basket:** it empties on reload and there's no checkout, because there's no shop backend to connect to.
- **Font:** the theme asks for Inter, which the app doesn't load, so you'll see a fallback font unless Inter is installed on your machine.

**Browser check:** headless Chrome exited as soon as it started, and my retry with a different headless browser was refused because it needed an approval nobody could give. Check it at phone width in particular, where the four colour cards and three tabs are the likeliest to be cramped.
