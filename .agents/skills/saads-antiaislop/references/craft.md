# Craft

Starting values, not a house style. Let the direction move them. If the client's real brand has a good system, keep its values and only fix how they're used.

## Spacing

- A 4px rhythm: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128
- Space shows grouping. Tighter inside a group than between groups
- Same thing, same size. All rows in a list share one height and one gap
- Sections about 80 to 128 apart on desktop and 48 to 80 on a phone, and not all the same. Vary the rhythm, and change the surface in some places
- Things line up. No stray nudges

## Type

- One or two families, and a third only for one job such as a wordmark. A few sizes far apart
- **Faces nobody chose:** Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, DM Sans, Space Grotesk, system-ui. These read as defaults, so have a reason if you use one (for example, it's the client's real brand font)
- **Overused but fine with a reason:** Playfair Display, Cormorant Garamond, Fraunces, Instrument Serif, Bebas Neue
- **Worth exploring, free:** Google Fonts and Fontshare. Try Gloock, Besley, Alfa Slab One, Hepta Slab, Rethink Sans, League Spartan, Antonio, Teko, Anton, Bricolage Grotesque, Familjen Grotesk, Instrument Sans, Syne, Sora; from Fontshare, Clash Display, Satoshi, Gambetta, Erode, Melodrama, Supreme
- Host fonts yourself for speed on mobile data if you can, with `font-display: swap`, and load only the weights you use
- **Display:** line height about 0.95 to 1.15, tighter as it grows. Tracking slightly negative on regular-width faces, around zero on heavy or condensed ones. Size with `clamp()` and check that long words don't overflow on a phone
- **Body:** 16px or more, line height 1.5 to 1.65, 45 to 75 characters a line
- **Small labels:** sentence case, the body face one step smaller. Tiny tracked capitals are the commonest tell
- `text-wrap: balance` on headings, `pretty` on paragraphs, `tabular-nums` on figures that compare
- A headline's length decides its size. Under 20 characters can go huge. Over about 90, rewrite it

## Layout

- Compose the first screen as a whole. Headline, one line and the main action visible without scrolling on common screens, with the next section peeking in
- Use `dvh` or `svh` for tall heroes, because `vh` jumps on phones
- Cap the content width on very large screens. Check it at 1920
- One main action, and at most one secondary. Everything else leaves the hero
- Stacked and centred is the template default. Try asymmetry, overlap or one huge element first
- Don't put cards inside cards, or use three equal icon cards just because you have three points. Give each kind of content its own form
- On a phone, everything stacks in reading order. Simplify dense things instead of shrinking them. Keep the call or book action within thumb reach

## Details

- **Radius by size:** controls 8 to 10, cards 12 to 16, and an inner radius equals the outer radius minus the padding. Not everything's a pill. Square can be the right answer
- **Borders:** quiet hairlines, the text colour at 6 to 10% opacity
- **Shadows:** neutral, soft and small. No coloured glow
- **Icons:** one set, one size and stroke, in the text colour. Never emoji as icons. Drop icons that add nothing
- **Numbers:** one format throughout
- Every interactive thing has hover, focus and pressed states inside the palette
- **Stat blocks are numbers:** a label, a figure and what it compares to. Don't add decorative charts to them

## Buttons

- Hero buttons 44 to 48 tall, with 16 to 20 of side padding
- The label is the verb of the action: "Book a fitting", "Call the shop". Not "Get started" or "Learn more"
- No arrow glued onto every button

## Copy

Half the design. It's the first place a generated page gives itself away.

- **Write as the owner would say it across a counter.** Their nouns, their town, a real number
- **Test each line:** can you picture it, could it be proven false, and could only this business say it? "Sourdough at four, gone by ten" passes all three
- **Headings say what you'll see or get.** Not "Our services" or "Why choose us"
- **Short:** headlines around seven words, about 80 words on a screen, and two-sentence paragraphs
- **Read only the headings.** They should tell the story alone
- **Avoid:** elevate, seamless, unleash, unlock, supercharge, empower, world-class, state-of-the-art, cutting-edge, game-changing, tailored, journey, "Whether you're X or Y", "It's not just X, it's Y", "Say goodbye to", exclamation marks, and triads of adjectives
- **Claims that can't be checked** come out, unless the client confirms they're real
- Curly quotes and proper apostrophes. Headings and buttons end without a full stop
- Clear English for the actual audience. Don't get fancier than they talk

## Pictures

- **Real first.** The client's own work and people beat anything else. Pull the best from their site and social accounts at full size, and tell them which ones you used
- **Few and large.** One great photo beats a gallery of weak ones, and a wall of photos reads as filler
- **Don't use generic stock people,** especially foreign stock families for local businesses
- **If there are no photos,** type and colour can carry the whole page, and often should. Don't fake it with drawings of the subject, or empty gradient blocks
- **Make images light.** Modern formats, sized per screen, lazy-loaded below the fold, with width and height set so nothing jumps
- **Logos:** use the real file. If theirs is too small, redraw it as a clean SVG and tell them
- **Generated images** only with a yes from the user, never presented as real work or real people

## Forms

- Few fields, real labels, right keyboard on a phone (`tel`, `email`)
- Errors say what happened and what to do
- WhatsApp and call links often beat a form in Pakistan and for trades
