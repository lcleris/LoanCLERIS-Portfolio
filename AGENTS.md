# AGENTS.md

Instructions for every coding agent in this repository. `CLAUDE.md` imports this file with `@AGENTS.md`.

## State of the repository (2026-12-17)

- The code under `components/`, `pages/`, `i18n/` and `styles/globals.css` is the old portfolio (Next.js Pages Router, React 18, Tailwind 3). It predates the design system and is being replaced.
- `prototype/` is the review build of the five panels on `styles/tokens.css`: one HTML file and `scene.js` (the three.js board). It is what the `prototype` statuses in `DESIGN.md` point to. It is not production code; open `prototype/index.html` in a browser to see it.
- The stack migration is not decided (`PRODUCT.md`, "Capabilities and Constraints"). Do not upgrade a dependency, move a file between `pages/` and `app/`, or delete old components until `PRODUCT.md` records the decision.
- The design system is described but not enforced: no lint rule, test or CI check exists for it yet (`design-system-audit.md`).

## Building UI

1. Read `DESIGN.md` before writing UI code. It lists every token with its usage and every component with its status.
2. Read `PRODUCT.md` before writing or changing copy. It says who the site is for and which facts are not confirmed.
3. Colours, radii, type sizes, easings and the durations that have a token come from `styles/tokens.css` through `var(--token)`. A file you create or edit adds zero hits to this search:

   ```bash
   rg -n -e '#[0-9a-fA-F]{3,8}\b' -e 'rgba?\(' -e 'hsla?\(' -e 'oklch\(' --glob '!styles/tokens.css' --glob '!prototype/scene.js' --glob '!*.md' components pages styles prototype
   ```

   The one exception is a three.js scene file (`DESIGN.md`, "Warnings agents need").
4. Use the component from the table in `DESIGN.md`, "Components", whose usage matches the need. A component with status `missing` is not built as a side effect of another task; see "When the system has no answer".
5. Match a design value to a token by usage, never by the nearest number.
6. Before writing any animation, load the `animate` skill; for anything dragged, `gesture-ui`; for anything tied to scroll, `scroll-animations`. The numbers in `DESIGN.md`, "Motion", win over a skill default.
7. Before designing a new panel or changing the look of an existing one, load the `impeccable` skill. It reads `PRODUCT.md` and `DESIGN.md`.
8. A UI change is finished when it has been viewed at 390px and 1280px wide, in the dark theme and in the light theme, with every string present in English and in French.

## When the system has no answer

When the design system has no component, token or pattern for what you need, flag it with a gap entry instead of building around it. A blocker honestly reported is a good outcome; the patch is the failure.

A gap entry is one line under "Open" in `GAPS.md`: `- <Thing>: <what it must do>`. Then continue the task without the missing piece and name the gap in your report.

## Changing the design system

- A new token, a changed value or a new component is a change to `styles/tokens.css` and to `DESIGN.md` in the same edit: the value in the CSS, the usage in the table.
- The frontmatter of `DESIGN.md` repeats the main dark-theme values. When a value changes in `styles/tokens.css`, change it in the frontmatter and in the table too.
- Token names, token values and component statuses are Loan's decisions. Propose, wait for the answer, then write.

## Validation

`package.json` defines `dev`, `build`, `start` and `lint` (`next lint`). No test and no typecheck script exists. The package manager is bun (Loan, 2026-12-17); the README still says yarn and no lockfile is committed yet. After a change to code, run `bun run lint` and `bun run build`, and report the output.

## Working rules

- Work on a branch. Do not commit on `main`.
- Commit only when Loan asks.
