# Vydržte. — microsite prototype

Static site, no build step. Open `index.html` in a browser (double-click works), or serve the folder
with any static server (e.g. VS Code "Live Server").

## Structure
- `index.html` — all sections + the "Sledovat projekt" newsletter overlay
- `css/style.css` — design tokens (colours, type sizes) at the top, then one block per section
- `js/shape.js` — shape engine
  - `regionPath()` → "frame minus text boxes" → one SVG path with rounded convex + concave corners
    (the Vydržte. key-visual logic: the photo fills the shape, text sits in the cut-outs)
  - `regionPath(..., union=true)` → union of rects with the same rounded corners — used for the
    newsletter cube compositions and the blue title highlights on the paper overlay
- `js/vendor/lenis.min.js` — Lenis smooth scroll (MIT), local copy so it also works offline
- `js/app.js` — everything interactive (hero morph, sticky-note buttons, film, note wall, CTA, footer, form)
- `assets/img/` — web-sized renders from `Podklady/VLF_Nove_Vizualizace_2026`

## Things to set (top of `js/app.js`, `CONFIG`)
- `youtubeId` — once the spot is on YouTube. Empty = "Spot se právě natáčí" note. Embeds via youtube-nocookie.com.
- `newsletterEndpoint` — POST URL of your mailing tool (Ecomail, Mailchimp, Formspree…). Empty = demo (fake success).
  The form sends `email` and a honeypot field `website` (should stay empty). Consent = the hold action next to the "Odběrem newsletteru souhlasíte…" line.
- `unsubscribeEndpoint` — optional POST URL for the "Odhlásit odběr" button on the success screen. Empty = demo.
- `heroHold` / `heroMorph` — timing of the hero views.
- `holdMs` — how long you have to hold "Držte pro odběr".
- `cubesHold` / `cubesMove` — pause and move time of the cube compositions in the newsletter section.

## Buttons
Every button is a flat sticker: `<button class="sticker" data-label="Sledovat|projekt">`.
The `|` splits the label into the dark part and the coloured part; a label without `|` is one colour.

## Smooth scroll
Tuned in `js/app.js` (`new Lenis({ lerp: 0.14 })`). Higher lerp = snappier, lower = floatier. Turned off for people with "reduce motion" enabled.

## Hero compositions
`HERO` array in `js/app.js`. Each preset = background colour, image, headline lines and sub text.
Each line is `['text', position]`, where position 0 = left edge, 1 = right edge (anything in between works).
`top` (0–1) moves the whole headline block up/down. The shape is computed from the text automatically,
so new headlines or screen sizes need no manual drawing.

## Fonts
General Sans loads from Fontshare. To self-host, put `GeneralSans-Regular.woff2` and
`GeneralSans-Medium.woff2` into `assets/fonts/` — they are picked up automatically.

## Still TODO before launch
- Link "Zásady ochrany osobních údajů" (currently `#`) to the real privacy policy page
  (should contain the fund's IČO, address and contact for GDPR requests).
- Connect the real newsletter endpoint and set up double opt-in in the mailing tool
  (the success message already tells people to confirm via e-mail).

## Update — Figma "Vydržte MCP" (Nov 2026)
- Hero rebuilt from the 5 Figma layouts (`HERO` in `js/app.js`: desktop lines use the exact Figma
  positions at 1920×1080 and scale with the screen; `m` = phone/tablet-portrait layout).
  The Jazz/Tanec/… switches are part of the photo shape — the active one is a tab of it.
  No zoom on the photo. Headline text sits *under* the photo, so it only shows inside its cut-out.
- Scroll icon: desktop with a mouse only (hidden on tablet/phone).
- Video: Figma frame + rotated pink sticker with a play icon; no hover zoom.
- Newsletter banner: the 3 Figma compositions + 2 mirrored ones (`NEWS` in `js/app.js`).
- Sticker board (`STEPS` in `js/app.js`): drag the top sticker from the stack onto the board,
  click a placed sticker for more info. Desktop with a mouse only; elsewhere it's a simple grid.
  The magazine link is `CONFIG.magazineUrl`.
- Buttons and the footer wordmark are metaballs: a small rounded square follows the cursor and melts
  into them (SVG "goo" filter). When a button peels off it keeps that shape.

## Update — Dec 2026
- Hero: one quote, "Sedm let uteče jak voda", over four views of the building (Z mostu, Z ulice, Z teras,
  Z náměstí; `HERO` in `js/app.js`). They cycle on their own, without switches. Its margins (sides, bottom, gap under the header)
  equal the header button's top margin; logo and button use the same edge (`--edge`, set in js).
- "Na co se těšit" (`.feat` in `index.html`), after the timeline: four rows, photo left (rounded frame with a notch
  for the number, slow parallax), text right. Each row sets the page colour (`data-color`).
- Timeline "Co se děje a kdy" (`.plan`): on desktop the section pins and the stops scroll sideways; the line fills up to the `is-now` stop while scrolling,
  reached stops light up in their colour. Move `is-now` / `is-done` classes to update it.
- About text now says it's time to prepare, like paní Medvecká (the video ad stays).
- Sticker board is a game now: drag the top sticker onto a free spot and keep holding until it presses flat
  (`HOLD_STICK`, 1.2 s). Let go early and it peels back to the stack. Each sticker adds years
  (`YEARS` = 1, 2, 1, 2, 1): the counter goes 2026 → 2033, then the ending offers "Sledujte projekt".
  On phones/tablets: press and hold a sticker. Keyboard: Enter sticks it straight away.
- Type scale at the "TYPE SCALE" block in `css/style.css` (`--t-h2`, `--t-h3`, `--t-lead`, `--t-body`, `--t-kicker`). No pulsing animations.
- Text on scroll uses GSAP (ScrollTrigger + SplitText, local copies in `js/vendor/`), the same style as the NFVF
  site, applied the same way everywhere: `data-reveal="chars"` on headlines (characters rise out of padded line
  masks, scrubbed with the scroll), `data-reveal="text"` on smaller text (whole lines rise),
  `data-reveal="img"` on photos (open from the middle). Lenis is driven by GSAP's ticker.
- No eyebrow labels or all-caps labels. Highlight bars and underlines are rounded.

## Update 2 — Dec 2026
- Czech typography: one-letter words (a, i, k, o, s, u, v, z) and numbers before their unit are glued to the next
  word with a non-breaking span (`fixTypography()` in `js/app.js`, ported from NFVF `typo.ts`). Runs on load
  and on text added later (sticker info card).
- Invisible column grid: 12 columns (8 under 900 px), margins = `--edge`. Use `.grid` and `grid-column`
  to align sections. Press **G** to show the columns while designing.
- Reveal masks have extra room above, below and to the sides, so letters and accents no longer clip.
- Timeline is lighter: smaller headline, years, dots and line.
- "Víc než koncertní sál" is centred above a sticky block: the photo sits from column 2, text on the right.
  While scrolling, the photo changes, its corner notch slides right by its own width and the next number
  appears there; the old number drops away. Page colour follows each row.
- 2033 section is now a short pinned story in three beats: the year → the time left
  (7 let → 84 měsíců → 2 557 dní) → "Je čas začít se připravovat … jako paní Medvecká."
  Timings in `initStory()`. Without JS or with reduced motion it is a plain stacked section.

## Update 3 — Dec 2026
- Timeline: the headline and intro come first, wide and centred. Below them the stops pin and scroll sideways;
  each stop reveals as it comes in (year letter by letter, the square pops onto the line, then the text), and the
  grey line draws ahead of them. Years sit above the line, words below; squares have a 1 px outline.
  "Jsme tady" is a small dark note beside the current year (white outlines are kept for buttons only).
- Feature block: more room under the title; the corner number is smaller, centred in the notch and changes
  character by character inside a mask. `feat-tanec.jpg` is `hero-tanec.jpg` without the white strip at the top.
- 2033 story: each count (7 let / 84 měsíců / 2 557 dní) holds for longer; the line under it fits on one row.
  The Medvecká sentence is centred, and its photo pills grow out of a small bubble (same everywhere pills are used).
- The video sits right under that sentence; its title is smaller.

## Update 4 — Dec 2026
- Timeline (desktop): the headline starts centred on screen; scrolling slides it left and the stops come in beside it,
  then the whole strip keeps moving sideways (`startOff` in `layoutPlan`).
- Feature text sits one column closer to the photo (grid column 7).
- 2033 story starts while the section comes up (no empty screen). Beat 1 leaves upwards behind masks:
  the year letter by letter, then its blue bar, the sentence line by line.
- Photo pills in text grow from their bottom-left corner, in turn with the letters (`pillGrow`).
- Video: no title in the corner (kept for screen readers), so the frame has no notch.

## Update 5 — Dec 2026
- Timeline headline is "Co se děje a kdy?" (no intro line).
- Split text uses spans (`tag: 'span'`) and a copy handler, so copied text pastes as normal sentences.
- Photo pills in text rise inside the line mask as a thin sliver with the letters, then widen to the right.
- Year: the campaign launches Feb 2027 and the official line is "sedm let", so the headline year is 2034 (first season), like NFVF.
  The timeline shows 2033 as the trial run and 2034 as the first season. The sticker counter runs 2027 → 2034. The story counts 7 let → 84 měsíců with a small "roughly" note (no day count, the exact date is unknown).
- Feature notch now sits on the right edge, starting at the middle; each step it moves up by its own height (no corner, so its rounding stays clean).
- Story section is much longer to scroll (1120svh): the year and counts move slower and hold longer; the Medvecká sentence keeps its earlier pace, comfortable on a touchpad.

## Update 6 — Dec 2026 (sticker game, footer)
- Sticker game: centred, smaller headline; no instruction or error text. After ~3 s idle the next sticker lifts its
  corner and leans toward its spot (`nudge`). Only the next spot is outlined; its outline draws in (SVG trim path) after each stick.
- The year (2027 → 2034) is a small dark panel, sticky to the bottom of the screen but only within the section.
- Ending: "Jste připraveni na rok 2034. Teď už víte, že to vydržíte. Sedm let uteče jak voda." + "Začít znovu".
- Footer: links for Zásady ochrany osobních údajů, Nastavení cookies and Kontakt (placeholders, `data-todo`), plus a © line.
- Sticker row stays centred: it starts with one spot in the middle and grows by one after each stick (`pg.shown`).
- The first sticker sways gently until first touched (`is-wobble`); later ones get the idle nudge.
- On a stick, the "+N roky" tag flies into the year panel; the year changes when it lands, then the next spot appears.
- Text links (Začít znovu, Zavřít, footer links): faint line, full line wipes in from the left on hover and leaves to the right (NFVF footer system).
- First sticker: quick springy hops straight up toward its spot (`card-hop`). At the end, all stickers lift their corners in a wave every few seconds (`peelWave`) to show they can be opened.
- Footer: under the big "Vydržte." everything sits on the 12-column grid (8 on tablets). The claim takes columns 1–6 and the legal links columns 10–12, with the © line along the bottom. Phones stack everything.
- Sticker game calm-down: every sticker in the stack keeps its place, so the next one never moves when a spot opens. The idle nudge is switched off. At the end the year panel grows and holds the closing text and "Začít znovu" instead of the years (`morphMeter`). Sticker buttons fly off faster and snappier (`peelFly` 560ms).
- Fixes: two stray `}` in style.css (from the footer and hop edits) dropped the newsletter overlay's rule, so it opened under the hero. Body now uses `overflow-x: clip` instead of `hidden`, so the sticky year panel stays put while a sticker card is open (Lenis pauses scrolling then).
- Newsletter: airy again. Big title, one line ("Občas vám napíšeme, jak roste Vltavská filharmonie."), lots of room, a rounded e-mail field, then the legal text with the hold button. A plain click (or letting go too early) shows a red line floating above the button (absolutely positioned, so nothing else moves): "Tlačítko je potřeba podržet…". After subscribing it shows a title, the address in one sentence and the unsubscribe option. The year panel in the sticker section sits under the overlay (`.prep-stage` isolates the sticker z-indexes, panel z-index 3).
- Newsletter thank-you switch (`swapToDone`): after the sticker peels off, the form title leaves upward letter by letter inside its line masks while the rest fades, then "Hotovo. Teď už jen vydržet." rises in letter by letter and the sentence below rises line by line, the same motion as the page headlines.
