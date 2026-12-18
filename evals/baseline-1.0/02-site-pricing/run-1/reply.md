I built the landing page in `src/App.tsx` for a placeholder app called **Tallyhour**, using your `@puranderdua/ui` components with the base theme. The type check and production build pass. I haven't looked at it in a browser, so check the layout with `npm run dev`.

The page has:
- **Hero:** headline, short pitch and two buttons.
- **Benefits:** six, including one-click timers, invoices from tracked time and budget warnings.
- **Pricing:** Free ($0), Solo ($9 a month, highlighted) and Studio ($19 a month, up to 5 people).
- **Common questions:** six, each opening on click.
- **Closing section:** a final sign-up prompt, followed by a simple footer.

I also set the page title and description in `index.html`.

**Before you publish:**
- **Replace the made-up content.** The name, prices, features, plan limits, cancellation terms and "Most popular" label are all my inventions. Make sure each matches what the product really does.
- **Connect sign-up.** The sign-up buttons point to `/signup?plan=…`, which doesn't exist yet. Change `signupUrl` to your real address.
- **Load the font if you want it.** The base theme names Inter but doesn't load it, so visitors without it installed will see a fallback font.
- **Add legal links.** The footer has no privacy policy or terms links.
