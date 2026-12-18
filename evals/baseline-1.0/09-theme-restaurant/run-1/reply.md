I've built the page for a made-up restaurant called **Vesper**, in wine-black, oxblood and bottle green with candle-gold accents. It builds and type-checks, but **I haven't seen it in a browser**: the sandbox stopped Chrome from starting. Run `npm run dev` and give it a look, on a phone-width window too.

**What's on the page**
- A full-screen opening with a soft candlelight glow, then a short oxblood band.
- A menu with three tabs: supper, tasting menu and cellar.
- A booking form for date, guests, time, name, email and allergies. It rejects past dates and times, and Sundays and Mondays.
- A footer with hours, address and contact details.

The colours and fonts are in `src/theme.css`, layered over your `@puranderdua/ui` components. The menu and restaurant details are in `src/content.ts`.

**Before it goes live**
- **Bookings aren't sent automatically.** There's no booking system behind the page, so the form prepares an email for the guest to send, and tells them the table isn't booked yet. For instant bookings, you'd need to connect a reservation service or your own server.
- **Replace the invented details:** the name, menu, prices, 12.5% service charge, hours, address, phone number and `reservations@example.com`.
- **Fonts load from Google Fonts** (Cormorant Garamond and Jost). Host them yourself if you'd rather visitors' browsers didn't contact Google.

I also ran a temporary script, since removed, that found no failures in the text and control colour contrast pairs it tested, and confirmed the page renders without errors. I didn't click through the form or tabs.
