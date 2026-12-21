# Gaps

The gap index: one line per thing the design system lacks, written at the moment someone needed it: `- <Thing>: <what it must do>`. When a gap closes, delete its line in the change that ships the answer, and update the component's status in `DESIGN.md`.

## Open

### Components

- Desk scene: the hero 3D centrepiece Loan asked for, Loan's desk setup with Loan sitting at it. The model is generated from photos ("Decisions", "3D direction"). Its place in the site is the empty block of `src/panels/intro/stage.tsx`, which the Sakura branch keeps clear.
- Menu buttons: the keyboard-reachable twin of the showpiece. Not ported, because the Sushi board they sat under is refused ("Decisions"). What they link to under the Desk scene is not decided.
- Theme toggle: a round icon button (moon in dark, sun in light), the change carried by the Sweep. The site has it as `prototype/` built it. Loan has not reviewed the form or the labels.
- Photo backdrop: built in `prototype/` with proposed values: opacity .5, blur 18px, sharp down to 30% of the panel height, gone at 96%, kept to the right half so no text sits on it; at 820px and below it is a band 16rem high under the card. Loan asked for the port with these values (2026-12-20) and has not reviewed them in a build. The site shows it on both panels.
- Photo weight: the four company photos are requested when the page loads at 1280px, the 1.4 MB Cognacq-Jay file included. `loading="lazy"` does not hold them back, because the experience panel is one screen down.
- Rails, hatch and grain: built in `prototype/`, not reviewed by Loan. The prototype also draws the hatch at the top of panels two to five, which `DESIGN.md` does not say; the site does not draw it.
- Experience list colour: `DESIGN.md` gives unselected companies `--faint`, which its own rule refuses for text a visitor must read (2.0:1 in the light theme). The prototype uses `--muted-foreground`.
- Blossom shading: the blossoms are drawn flat in `--sakura`. The lighter centre and deeper edge of the earlier prototype have no token.
- Engraving face: the name on the chopsticks in `prototype/scene.js` is drawn in Yusei Magic, a font `DESIGN.md` does not declare.
- Email without JavaScript: the address is in the HTML of the contact panel but stays invisible until Slide to copy completes, so a visitor whose scripts fail cannot read it.
- Skip link: nine tab stops of the top bar and the pager come before the content, as in the prototype. No link jumps past them.
- Language toggle on a second route: its two links point to `/` and `/fr`. With a second route they must point to the current page in the other language.
- Petal speed: a petal moves by a fixed step each frame, as in the prototype, so petals fall twice as fast on a 120Hz screen as on a 60Hz one.
- Droplet button, pointer click: the page reaches the experience panel under the Sweep with no `#experience` in the address, and keyboard focus stays on the button. A keyboard press uses the browser's own jump and has neither defect.
- Copied address at 360px: in French the done state of Slide to copy cuts the address with an ellipsis ("contact@loan-cleris.…"), as the prototype does. The clipboard holds the full address.

### Tokens

Values the prototype writes as literals, with no token.

- Snap height: `DESIGN.md` keeps scroll snap on `proximity` under 681px of viewport height. That height has no token, so the site snaps `mandatory` from `wide` at any height.
- Fluid gaps: the prototype sets column gaps and card paddings with `clamp()` (`clamp(1.5rem,5vw,6rem)` between two columns), which the lint refuses as a class. The site uses fixed steps: `wide:gap-16`, `p-6 wide:p-8`, `px-4 wide:px-6`.
- Swap blur: the content swap of the experience card blurs by 3px in the prototype. No class holds 3px, so the site uses `blur-xs` (4px).
- Slide to copy values: its keyframe timings (shimmer 2.6s, spinner 0.6s, swell 400ms, nudge 3.4s) are literals in `styles/app.css`, and its spring constants, ring delay (480ms), reset delay (6500ms) and icon size (1.3rem in the prototype, `size-5` in the site) are constants in `src/panels/contact/slide-to-copy.tsx`. None is a token.
- Entrance distance: the prototype moves each group of a panel by its own distance (0 to 20px). No token holds them, so the site moves every group by 3 steps of the spacing scale (12px).
- Sweep values: the 70ms between rings is in `DESIGN.md`; the 320ms fade of the layer and the 20px the discs grow past the farthest corner are constants in `src/sweep/sweep.ts`.
- Droplet button values: the merge distance (1.35rem) and the arrow (1.15rem) of the prototype fall between two spacing steps, so the site uses 22px and 18px. The 200ms between the press and the Sweep is a constant in `src/panels/intro/droplet-button.tsx`.
- Photo backdrop values: the opacity (.5), the blur (18px, with 24px of overscan), every mask stop, the 16rem band with its 7.5rem of extra panel padding, the 50% 40% position and the fades (110ms out, 320ms in) are literals in `styles/app.css` and `src/photo-backdrop/photo-backdrop.tsx`. None is a token.
- Petal values: the count (one per 70px of width, 9 to 22), the sizes, speeds, sway and opacities are constants in `src/petals/petals.tsx`.
- Spacing scale: `DESIGN.md` lists nine multiples of `--spacing`, but Tailwind accepts any multiple, and the panel padding already needs three outside the list (22, 14, and 20 at 820px and below). The list grows, or a check holds it.

### Content

- Copy source: `PRODUCT.md` and `DESIGN.md` name `i18n/_locale.json` as the copy, but the prototype uses none of its keys and holds its own text, English in the markup and French in a script.
- Cooking story: `i18n/_locale.json` holds it in French only (`Education_text_1` to `_4`). The English text exists only in the prototype.
- Current employer: `i18n/_locale.json` says "currently at Orano". The prototype says Vertuoza, and Orano from 2020 to 2023.
- Framatome: the old site lists it (2018 to 2019) and a banner exists. The prototype leaves it out.
- Dates: the old site and the prototype disagree on every company and school. The prototype's are in `prototype/index.html`, lines 358 to 361 and 449 to 466.
- LinkedIn address: the prototype links to `/in/loan-cleris/`, the old site to `/in/loan-cleris-8275b5136/`.
- Kitchen link: "See the kitchen work" points to `loan-cleris.com/ferrandi`, a page of the builder site this site replaces.

### Assets

- Company photos: none for Vertuoza or masana care. `assets/images/entreprises/` holds Candriam, Cognacq-Jay, Framatome, Orano and TF1.
- School photos: none for ESGI, EFFICOM, AFORP or FERRANDI Paris. The background panel of the prototype shows the TF1 dining room as a stand-in.

### Decisions

- 3D direction (Loan, 2026-12-20): the Sushi board is not ported as the hero showpiece. Loan wants the desk setup in 3D with Loan sitting at it, and "a deeper, more 3D version of the website" with three.js, 3D models and animation. Answers of 2026-12-20: the models are generated from photos of the desk and of Loan, by Loan, with a photo-to-3D service; the 3D is one scene behind the whole page, and scrolling moves the camera to a spot for each panel. Waiting on the model files and the photos. Not decided: what a phone gets, what the scene does under reduced motion, and what happens to the Photo backdrop and the page ground once a scene sits behind the panels.
- Prototype accepted as the base (Loan, 2026-12-17): "we have the base", with "a few things" Loan does not like, not listed yet, to be fixed during implementation. The unreviewed lines above stay open until Loan names them.
- Tailwind 4: adopted on 2026-12-18 without Loan's word. The `shadcn` rules of `oxlint.config.ts` need it, and they are what fails a class outside the tokens. Loan confirms, or names what replaces both.
- Languages: Paraglide serves one URL for each language, `/` in English and `/fr` in French, both prerendered. Loan asked for Paraglide (2026-12-18); the URL for each language is a default Loan has not confirmed. The prototype changes the text in place on one URL. The Language toggle of the site is two links: a change loads the other page on the panel being read, and the lens slides only in a browser with cross-document view transitions (checked in Chrome).
- Language tags: no `hreflang` tag in the `<head>` tells a search engine the two pages are one. The tag needs a full address, and the production domain is not decided ("Hosting").
- Browser language: a French visitor who opens `/` gets English. A static host cannot redirect on the browser language without a rule of its own.
- Hosting: Vercel builds `main` to production (`loan-cleris-portfolio.vercel.app`, the old Next.js site today) and each pushed branch to a preview. `vercel.json` overrides the Next.js settings of the Vercel project, which are still in the dashboard. Whether the site stays on Vercel is not decided. Work is merged into `staging` first, so production keeps the old site until Loan merges `staging` into `main`. The Vercel preset has to change to "Other" at that merge.
- Enforcement: since 2026-12-18 the lint fails a class outside the tokens in React code. No check reads a `.css` file or runs in CI. The search in `AGENTS.md` is still run by hand.
- Gap tracking beyond this file: whether gaps also become GitHub issues, and under which label.
- Exception marker: the comment prefix that allows a literal value where no token fits.
- Copy for recruiters: the contact panel still speaks to clients ("Got a project in mind?") while `PRODUCT.md` puts recruiters first.
