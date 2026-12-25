# AGENTS.md

Instructions for every coding agent in this repository. `CLAUDE.md` imports this file with `@AGENTS.md`.

## State of the repository (2026-12-23)

- The site is TanStack Start with TanStack Router on React 19, styled with Tailwind 4 on the design tokens, and prerendered to static HTML (`PRODUCT.md`, "Capabilities and Constraints"). The old Next.js site is deleted.
- The page is a journey through ten toy rooms, one for the intro, one for each of the six jobs, then school, stack and contact, in English at `/` and in French at `/fr`. Loan approved the style on 2026-12-23 and asked for a room of its own for each job. The fixed chrome is the top bar (seal, Language toggle, Theme toggle), the Pager and the Sweep, which only carries a change of theme.
- `src/rooms/` is the one 3D scene, a fixed canvas behind the page. The panels stay plain HTML: a `Stop` (`src/frame/stop.tsx`) is a stretch of page whose text stays in view while the scene changes behind it. `stops.ts` holds the order of the stops, the panel and the room of each and the camera (the scene turns on itself only between two panels, never between two jobs); `keys.ts` the figure the 96 keys build at each stop; `page.ts` measures where each text rests, and `journey.ts` and `follow.ts` turn the scroll into a change of room. `keyboard.ts` moves Space, the page keys and the focus from rest to rest. One swipe or one notch of the wheel is one stop: CSS snaps a finger (`data-snap` in `styles/app.css`), `snap.ts` moves the page at once for the wheel, `follow.ts` gives the change of room its whole 2.1 seconds, and `copies.ts` holds the text in the window so that it leaves and comes with its room. With no WebGL, `<html>` gets `data-flat`, the canvas goes and the stops shrink to their text.
- To add a stop: a `Stop` in the panel, its line in `STOPS` in the same place, and a figure in `keys.ts`. The scene finds each section by the id of its stop. `src/frame/panels.ts` is the order of the panels, read by the pager.
- `src/rooms/signs.ts` paints the name on the wall of each room and, for a company, its logo as a neon that lights when the furniture has landed. The size and the place of a sign are in `ROOMS` (`stops.ts`). A logo is a list of paths in `MARKS`, one for each tube.
- The five cars hang in the desk room (`src/rooms/posters.ts`). Each poster is a clear button of `src/panels/intro/posters.tsx`, laid over it in each frame. They hang in a new order at each visit, and the order of `CARS` is the combination: a press lights the frame, a wrong one turns the wall off (`src/rooms/combination.ts`), and a press held 400ms brings the picture forward (`src/rooms/hold.ts`). To add a car: a line in `CARS`, at its place in the combination, its picture (9:16) in `assets/posters/`, and a copy 320px wide in `assets/posters/wall/` (`cwebp -q 80 -resize 320 0`). The wall loads the small copies; the full picture loads when the pointer or the focus reaches a poster.
- The secrets of the desk room are in `src/rooms/secrets.ts`, with a clear button for each in `src/panels/intro/secrets.tsx`. A press on Loan makes him speak (`talk.ts`). A press on the bowl feeds the cats (`cats.ts`): `cat-walk.ts` lays their path and `cat-body.ts` moves their legs, on the models of `models/cats.py`, which load when the pointer or the focus reaches the bowl. The right order of the posters starts the drive (`drive.ts`). A scene that takes over the room is an `Act` (`act.ts`): a pure function of its time that begins and ends on the idle pose, with one moment (`stillAt`) for reduced motion.
- Each room has one secret: a visitor presses a thing of the room, and a cut scene plays by itself. A secret is never a game (Loan, 2026-12-24). `src/rooms/cut-scene.ts` holds what a scene is and plays it, and `cut-scenes.ts` lists them: the crane of Vertuoza (`crane.ts`) knocks the tower down and builds a house with the same 96 keys, the heart of masana care (`heart.ts`) beats until it bursts into small ones that make the room dance, the red button of Orano (`reactor.ts`) turns the atom into a small star, the screens of Candriam (`market.ts`) turn the market red, swallow the chart as a dollar bill and give it back green (`market-screens.ts` paints the screens, `market-keys.ts` moves the keys, `market-bill.ts` holds the bill), the old computers of Cognacq-Jay (`doctor.ts`) turn red until the 96 keys build a plus that goes into the router and heals them through the cables, the bell of the kitchen (`rush.ts`) starts the dinner rush, the bowl of the school room (`recipe.ts`) turns the chef hat into a dough that bakes in the laptop and comes out as a page, and the ship of the stack room (`deploy.ts`) sails over a sea of keys (`deploy-sea.ts`) with the three layers as its containers and puts them live. A scene is a pure function of its time that ends on the room at rest, with one moment (`stillAt`) for reduced motion. While it plays, the camera comes closer and the text of the job fades on a wide screen. To add one: its file, its line in `cut-scenes.ts`, and its button in the `SCENES` of its panel (`src/frame/cut-scenes.tsx` draws it).
- `models/` builds the rooms with Blender: `rooms.py` places the objects of `kit.py`, `bake.py` renders their light, `light.py` turns the bakes into textures. The result is `assets/rooms/<room>.glb` and three `.webp` for each room. The commands are at the top of `bake.py` and `light.py`; the last step is `gltf-transform meshopt`. Lint and format skip the Python.
- Shared folders: `src/chrome/` (top bar and pager, mounted in `src/routes/__root.tsx`), `src/sweep/`, `src/theme/` (reads, watches and stores the theme), `src/keyboard-click/` (tells a click made from the keyboard), `src/hanko/` (the seal), `src/goo/` (the filter that joins two shapes into one liquid shape).
- Each language is its own prerendered page, and the page cannot know the visitor's theme. So a language link is a plain `<a>`, never `<Link>`, and what differs between the themes is chosen in CSS with the `light:` variant, never in React state.
- `prototype/` is the review build of the five panels: one HTML file and `scene.js` (the three.js board). It is the source to port from, and what the `prototype` statuses in `DESIGN.md` point to. Lint, format, fallow and React Doctor skip it. Open `prototype/index.html` in a browser to see it.
- `prototype/desk/` is an earlier immersive version (the Desk scene, in a product-render look). The rooms replace it. Its five car posters are ported (`GAPS.md`, "Cars"). Serve the repository (`python3 -m http.server`) to see it, because a browser refuses its models and pictures from a file.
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
6. Build an interactive component (tabs, toggle, slider) on the unstyled parts of UI SDK (`@ui-sdk/react`). It is installed at one exact version and is in beta: read its docs in `node_modules/@ui-sdk/react/docs` before use. Slide to copy and the Theme toggle show how its parts are styled here.
7. Match a design value to a token by usage, never by the nearest number. When the lint refuses a value of the prototype because no token holds it, that is a gap, not a reason for an arbitrary value.
8. Before writing any animation, load the `animate` skill; for anything dragged, `gesture-ui`; for anything tied to scroll, `scroll-animations`. The numbers in `DESIGN.md`, "Motion", win over a skill default.
9. Before designing a new panel or changing the look of an existing one, load the `impeccable` skill. It reads `PRODUCT.md` and `DESIGN.md`.
10. A UI change is finished when it has been viewed at 390px and 1280px wide and at 1366x625 (a common laptop), in the dark theme and in the light theme, with every string present in English and in French, and with reduced motion. The scene follows the scroll and a change of room takes 2.1 seconds: wait for it before a capture.
11. The intro enters on load with `enter-load`, plus `delay-100` or `delay-200` for the second and third group. The text of every other stop is faded by the scene (`data-copy`); give it no entrance of its own.

## Writing React

- A component or a hook is a `function` declaration with its props destructured in the signature. The lint holds components; a hook is yours to hold. A plain helper may stay an arrow.
- Build a class list with `cn` (`src/cn/cn.ts`): `cn("base", { "opacity-0": hidden })`. What React knows is a condition there; what only the browser knows (hover, theme, pointer, reduced motion) is a Tailwind variant.
- A link inside the page (`href="#stack"`) or to another site is an `<a>`; a link to another route is `<Link>`.
- An effect is only for what lives outside React: an observer, an imperative widget. Something that starts with the node and stops with it is a `ref` callback that returns its cleanup (`src/rooms/rooms.tsx`); something that follows an action goes in the handler of that action.
- Before splitting a component, adding a boolean prop, or sharing state between components, load the `vercel-composition-patterns` skill.
- Before writing or reviewing a component, an effect or a dynamic import, load the `vercel-react-best-practices` skill. Its Next.js, server component and SWR rules have no counterpart here, and the React Compiler does the work of its `useMemo`, `useCallback` and `memo` rules.
- This file wins where a skill disagrees. Both skills are copies in `.agents/skills/`: update them with `bunx skills update -p`, never by hand.

## Where a file goes

The code is vertical: a folder holds what one part of the site does, never one kind of file.

- `src/routes/` holds route files. A route composes panels and holds no other markup.
- `src/panels/<panel>/` holds everything one panel needs: its React components, its data and its copy. The copy is `en.json` and `fr.json` in that folder, with every key prefixed by the panel name (`intro_lede`).
- The fixed chrome keeps its copy the same way, in `src/chrome/`, with the prefix `chrome_`.
- A hook, type or helper that one file uses lives in that file.
- Import a file of the same folder with `./`, and any other with `@/` (`src/`), `@assets/` or `@styles/`. `import.meta.glob` takes a path from the root: `/assets/rooms/*`.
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
- `bun run test` is `bun test`: every message has both languages, every figure fits in the 96 keys, the scroll gives the right change of room, and a room that failed to load is asked for again.

## Working rules

- Work on a branch. Do not commit on `main` or on `staging`.
- Version 2.0 is collected on `staging`. Create a work branch from `staging` and open its pull request into `staging`, never into `main`.
- `main` is production. It gets a merge from `staging` after Loan has checked `staging` on Vercel (`loan-cleris-portfolio.vercel.app`).
- A push to `staging` or `main` deploys: Vercel builds `staging`, its production branch, and no other branch (`vercel.json`), and a push to `main` publishes to `loan-cleris.com` through the `hostinger` branch (`PRODUCT.md`, "Capabilities and Constraints"). Never edit the `hostinger` branch by hand. Push or merge only when Loan asks.
- Commit only when Loan asks.
