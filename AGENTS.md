# AGENTS.md

Instructions for every coding agent in this repository. `CLAUDE.md` imports this file with `@AGENTS.md`.

## State of the repository (2026-12-20)

- The site is TanStack Start with TanStack Router on React 19, styled with Tailwind 4 on the design tokens, and prerendered to static HTML (`PRODUCT.md`, "Capabilities and Constraints"). The old Next.js site is deleted.
- The site renders the five panels, in English at `/` and in French at `/fr`, with the fixed chrome (top bar with the seal, the Language toggle and the Theme toggle; Pager), the Sweep, the panel entrance and the Petals. The intro holds the name, the katakana, the lede, the Droplet button with its quiet link, and the Sakura branch. The experience and background panels have the Photo backdrop.
- The hero has no showpiece yet. The Sushi board of the prototype is not to be ported: Loan wants the Desk scene in its place (`GAPS.md`, "Decisions", "3D direction"). `src/panels/intro/stage.tsx` is its empty place. The real desk and the real Loan wait on the model files Loan generates from photos. Until then the scene is designed with a stand-in desk and figure built from three.js shapes (Loan, 2026-12-22), in `prototype/desk/` only: nothing of it is ported to `src/` before Loan has reviewed it.
- `src/frame/panel.tsx` is the Panel with its eyebrow and its entrance: every panel renders through it. Its `backdrop` prop draws something behind the content (the Sakura branch, a Photo backdrop). `src/frame/panels.ts` is the order of the panels, read by the eyebrow numbers and the pager.
- Shared folders: `src/chrome/` (top bar and pager, mounted in `src/routes/__root.tsx`), `src/sweep/`, `src/petals/`, `src/hanko/` (the seal), `src/goo/` (the filter that joins two shapes into one liquid shape), `src/photo-backdrop/`.
- Each language is its own prerendered page, and the page cannot know the visitor's theme. So a language link is a plain `<a>`, never `<Link>`, and what differs between the themes is chosen in CSS with the `light:` variant, never in React state.
- `prototype/` is the review build of the five panels: one HTML file and `scene.js` (the three.js board). It is the source to port from, and what the `prototype` statuses in `DESIGN.md` point to. Lint, format, fallow and React Doctor skip it. Open `prototype/index.html` in a browser to see it.
- `prototype/desk/` is the review build of the immersive version: `index.html` and `scene.js` (the Desk scene). One scene sits behind six panels, each object on the desk is a section, and the camera follows the scroll. Loan's five cars are an easter egg: five framed posters on the wall above the desk, which come forward on a click and go back on a second one. Their pictures are in `prototype/desk/posters/` (9:16, Loan's pictures as they are); `scene.js` adds the words and the frame on canvas. Loan chose the product-render look for the models (`GAPS.md`, "Decisions", "3D direction"). The desk, monitor, keyboard, mouse and lamp are in that look: `models/desk.py` builds `models/desk.glb` with Blender (the command is at the top of the script), and `scene.js` swaps it for the stand-ins once it has loaded. The figure and the other objects are still stand-in shapes. Open `prototype/desk/index.html` in a browser; `?flat` shows it with no WebGL and `?reduce` with reduced motion. Opened from a file, the page keeps the stand-ins, the monitor shows no company photo and the posters show no picture, because the browser refuses file models and keeps file images out of WebGL: serve the repository (`python3 -m http.server`) to see them.
- `i18n/_locale.json` is the copy of the old site. Nothing reads it. The prototype uses none of its keys, and the two disagree (`GAPS.md`, "Content"). Take copy from the prototype until Loan settles each difference.
- Lint holds part of the design system in React code: a colour, type size, radius, shadow, easing or breakpoint outside the tokens fails. Spacing, font weight and letter spacing still take any value of Tailwind's own scales. Nothing checks a `.css` file or the prototype; the search in "Building UI" still does that by hand.

## Building UI

1. Read `DESIGN.md` before writing UI code. It lists every token with its usage and every component with its status.
2. Read `PRODUCT.md` before writing or changing copy. It says who the site is for and which facts are not confirmed.
3. Style with Tailwind classes. `styles/app.css` gives Tailwind the tokens of `styles/tokens.css` and removes Tailwind's own palette, type scale, radii, shadows, easings and breakpoints, so `bg-card`, `text-display` and `rounded-sm` exist and `bg-red-500` and `rounded-lg` do not. For a token with no class, use the variable form: `min-h-(--panel-h)`.
4. A file you create or edit adds zero hits to this search:

   ```bash
   rg -n -e '#[0-9a-fA-F]{3,8}\b' -e 'rgba?\(' -e 'hsla?\(' -e 'oklch\(' --glob '!styles/tokens.css' --glob '!prototype/**/scene.js' --glob '!*.md' src styles prototype
   ```

   The one exception is a three.js scene file (`DESIGN.md`, "Warnings agents need").
5. Use the component from the table in `DESIGN.md`, "Components", whose usage matches the need. A component with status `missing` is not built as a side effect of another task; see "When the system has no answer".
6. Build an interactive component (tabs, toggle, slider) on the unstyled parts of UI SDK (`@ui-sdk/react`). It is installed at one exact version and is in beta: read its docs in `node_modules/@ui-sdk/react/docs` before use. The experience tabs and Slide to copy show how its parts are styled here.
7. Match a design value to a token by usage, never by the nearest number. When the lint refuses a value of the prototype because no token holds it, that is a gap, not a reason for an arbitrary value.
8. Before writing any animation, load the `animate` skill; for anything dragged, `gesture-ui`; for anything tied to scroll, `scroll-animations`. The numbers in `DESIGN.md`, "Motion", win over a skill default.
9. Before designing a new panel or changing the look of an existing one, load the `impeccable` skill. It reads `PRODUCT.md` and `DESIGN.md`.
10. A UI change is finished when it has been viewed at 390px and 1280px wide, in the dark theme and in the light theme, with every string present in English and in French. Panels two to five stay hidden until they are scrolled 20% into view, so scroll through the page before a full-page capture.
11. A block of a panel that enters with it carries `enter`, plus `delay-100` or `delay-200` for the second and third group. The intro uses `enter-load`. At most three groups per panel.

## Where a file goes

The code is vertical: a folder holds what one part of the site does, never one kind of file.

- `src/routes/` holds route files. A route composes panels and holds no other markup.
- `src/panels/<panel>/` holds everything one panel needs: its React components, its data and its copy. The copy is `en.json` and `fr.json` in that folder, with every key prefixed by the panel name (`intro_lede`).
- The fixed chrome keeps its copy the same way, in `src/chrome/`, with the prefix `chrome_`.
- A hook, type or helper that one file uses lives in that file.
- A panel imports no other panel. `bun run fallow` fails with `boundary-violation` when one does.
- Code that two panels need gets its own folder under `src/`, named for what it does (`src/theme/`), never for what it is (`src/hooks/`, `src/utils/`, `src/components/`).

## Copy in two languages

Paraglide compiles the message files into `src/paraglide/`, which git ignores. Read a message with `m.<key>()` from `src/paraglide/messages.js`.

- A new panel adds its folder to `pathPattern` in `project.inlang/settings.json`, or its messages do not compile.
- A key with no French text compiles and shows English on `/fr`. `bun run test` fails on it.
- Route files know no locale: the router removes `/fr` on the way in and adds it on the way out (`src/router.tsx`). Link to `/`, never to `/fr`.
- A new route is prerendered in French only when a link reaches its `/fr` address or `vite.config.ts` lists it under `pages`.

## When the system has no answer

When the design system has no component, token or pattern for what you need, flag it with a gap entry instead of building around it. A blocker honestly reported is a good outcome; the patch is the failure.

A gap entry is one line under "Open" in `GAPS.md`: `- <Thing>: <what it must do>`. Then continue the task without the missing piece and name the gap in your report.

## Changing the design system

- A new token, a changed value or a new component is a change to `styles/tokens.css` and to `DESIGN.md` in the same edit: the value in the CSS, the usage in the table. A new token also gets its line in `styles/app.css`, or no class can use it.
- The frontmatter of `DESIGN.md` repeats the main dark-theme values. When a value changes in `styles/tokens.css`, change it in the frontmatter and in the table too.
- Token names, token values and component statuses are Loan's decisions. Propose, wait for the answer, then write.

## Validation

- After a change to code, run `bun run check` and `bun run doctor`, and report the output. `check` is format, lint, test, fallow and build.
- `bun run lint` is also the type check. It compiles the messages first, and prints nothing more when it passes.
- A lint or fallow finding is fixed in the code. A rule of `oxlint.config.ts` or `.fallowrc.jsonc` is turned off or lowered only when Loan asks.
- `bun run test` is `bun test`. Two tests exist: every message has both languages, and the Sakura branch is the one the prototype draws.

## Working rules

- Work on a branch. Do not commit on `main` or on `staging`.
- Version 2.0 is collected on `staging`. Create a work branch from `staging` and open its pull request into `staging`, never into `main`.
- `main` is production. It gets one merge for version 2.0, from `staging`, after Loan has checked the whole site on the `staging` preview.
- A push deploys: Vercel builds each pushed branch to a preview and `main` to production. Push or merge only when Loan asks.
- Commit only when Loan asks.
