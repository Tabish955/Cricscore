# Motion and 3D

## The sense of it

Motion should mean something. It shows what changed, where something came from, or carries the page's one idea. The best pages have one big scroll idea and calm behaviour everywhere else. Weak pages have everything floating, pulsing and fading up.

**How much does this client need?**

- **Trades and small local services:** very little. A fast page that's easy to use is the design. A small reveal, good hover states, maybe one clever moment like a sketch drawing itself. Don't risk the phone call for an effect.
- **Restaurants, clinics and smaller brands:** one considered scroll moment, or one small interactive thing.
- **Places people visit for the experience, or institutions that want to feel significant (parks, colleges, big venues):** a full 3D site is available. Use it when the 3D idea is the best answer to the job, not because the client is big enough to allow it. A strong page with one small moving part often beats a whole 3D world.

## Worth stealing, as ideas

- **One opening moment:** the page settles once, and the content is visible without it
- **Pinned and scrubbed scenes:** the section holds while scroll plays the story, and scrolling back reverses it
- **Image sequences:** frames tied to scroll. Heavy, so keep them short and compress hard
- **One thing reacting to you:** the cursor or finger affects a single object, not the whole page
- **A word set in motion:** a marquee of real information, and it pauses on hover and focus
- **A number that counts** because it matters

## What to remove

- Fade-up on every section, and things flying in from different sides
- Loops with no reason: pulsing dots that aren't live, shimmering headings, breathing glows, floating elements
- Hover lifts or scaling on every card
- Custom cursors, cursor trails and parallax for its own sake
- `transition: all`, and animating width, height, top, left or margins. Move `transform` and `opacity`
- Bouncy overshoot on interface states, unless the brand is playful and it's kept to one place

## Timing, as a start

- Feedback about 120ms, hover and menus about 220ms, things entering about 420ms. Exits a bit quicker
- One easing family across the page. Linear only for scrubbing
- Staggers of 30 to 100ms, and short overall

## A 3D recipe that holds up on phones

1. **One persistent object or world,** built from code, carries the whole page. Don't load a new scene per section
2. **Scroll is the conductor.** One timeline owns the story, and sections are chapters
3. **Render on demand.** Draw only when something changes, and stop when off-screen or the tab is hidden
4. **Device tiers** (high, mid, low) chosen at start, with less geometry and effects on low
5. **A frame-time governor.** If it's dropping frames, automatically step down
6. **Motion only where it means something.** The wheel turns because you scrolled

**The phone comes first:**

- The page works and looks finished before any 3D loads. A good still image or poster shows immediately
- Load 3D after first paint, and only if the device can handle it. Otherwise keep the still
- Check on a phone-sized screen, and with CPU throttling if you can. Touch scrolling must never feel trapped
- Keep Three.js out of the initial bundle, and watch total page weight
- Reduced motion gets a single composed frame, with no scrubbing

**Before promising a big 3D idea,** make sure it can be built from code at good quality. A cheap-looking 3D model is worse than a great photograph. If you can't make it look real, use the photo.
