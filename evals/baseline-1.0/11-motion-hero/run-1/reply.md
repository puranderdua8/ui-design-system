I built the top of the home page for a made-up museum, the **Perihelion Museum of Space**. The type check and production build pass, but **I haven't seen it rendered**: the sandbox stopped headless Chrome from starting.

**What the visitor sees**
- **Opening:** Earth's horizon under the headline "How far from home?", with a button to skip to the exhibits.
- **The memorable moment:** scrolling pulls you away from Earth while a distance counter climbs from 400 km. The planet shrinks to a globe, the Moon passes, and at 6 billion km Earth is a ringed dot in a band of sunlight, captioned **"That dot is us."** It's based on Voyager 1's "Pale Blue Dot" photograph, but drawn in code rather than using the photo.
- **Exhibits:** a short light section with three cards (Low Orbit, The Moon, The Long Voyagers).

Visitors who have reduced motion turned on get the same story as still frames.

**To check it**, run `npm run dev` and scroll slowly, on both a wide window and a phone-sized one. I ran the drawing code for every scroll position at three screen sizes without errors, but that doesn't show how it looks. From estimating the layout, the places I'd watch are:
- the first caption possibly touching the bottom of the globe
- the headline overlapping the horizon on a phone held sideways

**Before publishing**
- **Placeholder content:** the museum name, hall names and exhibit descriptions are invented, so swap in your real ones.
- **Font:** the theme asks for Inter, which the page doesn't load yet, so visitors without it installed will see their system font.

The main code is in `src/scene.ts` (the drawing), `src/PullBack.tsx` (scrolling and captions) and `src/App.tsx` (exhibits). I also changed the page title in `index.html`.
