I've built the festival page, for a made-up event called **Fizz & Wonder**. It passes the type-check and production build, but **I haven't seen it rendered**: the screenshot command was blocked in this session. Run `npm run dev` and look at it on both a wide screen and a phone width.

**What's on the page**
- **Header and hero:** links to the programme and tickets, a teal banner with floating emoji bubbles, and yellow pills for the dates, venue and ages.
- **Programme:** Saturday and Sunday tabs, each with four activity cards showing time, place and age range.
- **Tickets:** four selectable options (child £8, adult £10, family £30, weekend family £52) with a line showing the current pick.

**Look**
It uses your `@puranderdua/ui` components, with a festival theme in `src/theme.css`: teal, raspberry, sunshine yellow and cream, with pill buttons and large rounded cards. The floating and smooth scrolling switch off for people who prefer reduced motion.

**Before you publish**
- **Placeholder details:** the name, dates, venue, activities and prices are all invented. Edit them in `src/content.ts`. The name also appears in the `<title>` in `index.html`, and "Ages 3–12" is in `src/App.tsx`.
- **No booking yet:** the page says online booking isn't open. Send me a booking link or system and I can connect it.
- **Fonts:** the download of two rounded web fonts was denied, so the page uses fonts already on the visitor's device. It will look roundest on Apple devices and may look plainer on Windows or Android.

I also added `scripts/check-contrast.cjs`, which you can rerun after changing colours. All 69 colour pairs it checks currently pass WCAG contrast.
