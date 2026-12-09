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
- `js/app.js` — everything interactive (hero morph, sticky-note buttons, film, note wall, CTA, footer, form)
- `assets/img/` — web-sized renders from `Podklady/VLF_Nove_Vizualizace_2026`

## Things to set (top of `js/app.js`, `CONFIG`)
- `youtubeId` — once the spot is on YouTube. Empty = "Spot se právě natáčí" note. Embeds via youtube-nocookie.com.
- `newsletterEndpoint` — POST URL of your mailing tool (Ecomail, Mailchimp, Formspree…). Empty = demo (fake success).
  The form sends `email` and a honeypot field `website` (should stay empty). Consent = the hold action next to the "Odběrem newsletteru souhlasíte…" line.
- `unsubscribeEndpoint` — optional POST URL for the "Odhlásit odběr" button on the success screen. Empty = demo.
- `heroHold` / `heroMorph` — timing of the hero compositions.
- `holdMs` — how long you have to hold "Držte pro odběr".
- `cubesHold` / `cubesMove` — pause and move time of the cube compositions in the newsletter section.

## Buttons
Every button is a flat sticker: `<button class="sticker" data-label="Sledovat|projekt">`.
The `|` splits the label into the dark part and the coloured part; a label without `|` is one colour.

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
