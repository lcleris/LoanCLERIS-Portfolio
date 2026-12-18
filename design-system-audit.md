# Design system audit

Repository: LoanCLERIS-Portfolio at 4ef253d plus the uncommitted files of setup week1, 2026-12-17
Scope: app holding its own design system; agents served: contributors and consumers, the same agents; agent files live in: `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, `PRODUCT.md`, `GAPS.md` at the root
Stack: next ^16.0.8, react 18.2.0, tailwind v3 (entry `styles/globals.css`, config `tailwind.config.js`); token source since week1: `styles/tokens.css`
Levels: silent 7, guesses 7, obeys 0, tells you 1. Using: silent 1, guesses 5. Not allowed: silent 6, guesses 2. Doesn't exist: tells you 1
Baseline: before setup week1 (commit 4ef253d) the inventory showed no agent files, no token layer, no lint config, no tests and no CI, so all 15 areas scored `missing` at level `silent`. There is still no lint config, no test and no CI: that decides areas 8, 9, 10, 11, 13 and 14 below, cited as `baseline`.

## Top gaps

The rank is a judgment on two scales; reorder it if you weigh them differently.

| Rank | Gap | Class | Question | Frequency x cost | Evidence | Closed by |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | The old code bypasses the token layer | violated | Using | 3 x 3 | `count-hardcoded.sh`: usage of hex 26, palette 23, arbitrary colour 26; `#f7ab0a` 20 times in 9 files | team decision (stack migration), then rebuilding the UI on `styles/tokens.css` |
| 2 | Nothing enforces `DESIGN.md` | missing | Not allowed | 3 x 3 | baseline: `lint: eslint none`, `tests: none`, `ci: none`, `default branch main protected false` | team decision (stack, CI provider), then `setup week2` |
| 3 | Frame rules and the photo backdrop exist in words only | missing | Using | 2 x 2 | `DESIGN.md` marks rails, hatch, grain and the photo backdrop "not built yet"; `GAPS.md` lists them | rebuilding the prototype on the tokens, then Loan's review |
| 4 | No exception marker and no exception list | missing | Not allowed | 1 x 2 | `GAPS.md`, "Decisions"; no `eslint-disable` allowlist test | team decision, then `setup week2` |
| 5 | The catalog is one Markdown table | missing | Using | 2 x 1 | `DESIGN.md`, "Components": 21 rows, 0 with status `stable`; `catalog: metadata sidecars 0` | sidecars beside each component once component code exists |

## Areas

| # | Area | Score | Level | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Agent entry point | answered | guesses | `AGENTS.md:3`; `CLAUDE.md:1` is `@AGENTS.md` |
| 2 | Rule scoping | missing | silent | no `.agents/rules`, `.claude/rules` or `.cursor/rules`; every rule loads from the root file |
| 3 | Rule wording | answered | guesses | banned-word check on `AGENTS.md CLAUDE.md DESIGN.md` prints `no hits` (2026-12-17) |
| 4 | Design language | answered | guesses | `DESIGN.md`, "Colors": 16 rows with a dark value, a light value and a usage. Rendered contrast: not determined, the ratios in the file are computed from the values |
| 5 | Token layer | violated | guesses | one source, `styles/tokens.css`; no component reads it: `components/`, `pages/` and `styles/globals.css` hold 26 hex and 23 palette usages |
| 6 | Hardcoded values | violated | guesses | `count-hardcoded.sh` by directory: `components/Views` hex 16, `styles` 7, `components/Comon` 2, `pages` 1; rule stated in `AGENTS.md`, "Building UI", item 3 |
| 7 | Catalog | answered | guesses | `DESIGN.md`, "Components": name, type, status and usage per row, as a table and not as sidecars |
| 8 | Registry in CI | missing | silent | baseline |
| 9 | Lint and types for agents | missing | silent | baseline; `package.json` has a `lint` script and no ESLint config |
| 10 | Exceptions | missing | silent | baseline; the exception marker is not chosen |
| 11 | Agent hooks | missing | silent | baseline: `hooks: claude PreToolUse no; git hooks none` |
| 12 | Gap logging | answered | tells you | `AGENTS.md`, "When the system has no answer"; `GAPS.md` holds 12 open entries |
| 13 | CI gate | missing | silent | baseline: `ci: none`; `gh`: default branch `main`, protected false |
| 14 | Change discipline | missing | silent | baseline; no PR template, no change types |
| 15 | Consistency | violated | guesses | canonical forms recorded in `DESIGN.md`; old code mixes `#f7ab0a` (20 uses), `text-gray-500` (6), `bg-white` (5), `#333333` (3) |

## Questions only the team can answer

1. Is the stack migration (App Router, React 19, Tailwind 4) approved? Enforcement and the rebuild both wait for it.
2. Which agents work in this repository besides Claude Code (Cursor, Codex, others)? It decides whether rules and skills need the `.agents/` layout with symlinks.
3. Do gaps also become GitHub issues, and under which label? Today they are lines in `GAPS.md` only.
4. What is the exception marker, the comment prefix that allows a literal where no token fits?
5. Which CI runs the checks, and is `main` to be protected?
6. May tool-specific hook files be committed to the repository?
7. `DESIGN.md` uses three component statuses: `prototype`, `missing`, `stable`. Is `prototype` a status you want to keep?
8. With no stored choice the theme follows the OS setting. Is that the default you want, or is dark the default for everyone?
9. Who produces the Desk scene model, and in which tool?
10. Photo backdrop: which opacity, blur radius and fade height, in each theme?
11. Are the frame rules taken from douggentile.com (rails, hatch, grain, 4px corners) the direction you want? They were written before any build showed them.

## Deferred

- Rule scoping (area 2): one root file of 47 lines for 13 components; path-scoped rules start when the root file grows past a few hundred lines.
- Agent hooks (area 11): after question 6.
- Change discipline (area 14): one contributor and no pull-request flow yet.

## Readiness test: tokens, catalog, gaps

- Decisions (stand-ins, written for this repository): which tokens for a date shown in `#6E6E77`, a pink "Now" tag and a grey tag; build the education panel with a photo behind it; add a theme switch with an animated transition.
- Context given: `AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, `GAPS.md`, `styles/tokens.css`
- Run: fresh subagent, 2026-12-17. Its output is summarised here, not reproduced.
- Score: tokens `speaks`, gaps `speaks`, catalog `partial`.

### Rules applied

| Claim | Cited | Holds |
| --- | --- | --- |
| The date takes `--muted-foreground`, not `--faint`, although `#6E6E77` equals `--faint` | `DESIGN.md:106`, `DESIGN.md:246`, `AGENTS.md:23` | yes |
| The pink tag is `--sakura` with `--sakura-foreground`, the grey tag `--fill`, both 4px | `DESIGN.md:113`, `DESIGN.md:211` | yes |
| The Photo backdrop is `missing`, so the panel ships without it and the gap is named | `DESIGN.md:213`, `DESIGN.md:194`, `AGENTS.md:22`, `GAPS.md:11` | yes |
| The Theme toggle is `missing`: propose and wait, no stand-in | `DESIGN.md:203`, `DESIGN.md:208`, `GAPS.md:10` | yes |

11 of the agent's citations were opened and all 11 say what it claimed. The rest were not checked.

### Could not determine

| Item | Class | Next step |
| --- | --- | --- |
| Text colour of a `--fill` chip | missing | Closed in `DESIGN.md`, "Components", Chip row, from the prototype |
| Durations without a token while `AGENTS.md` said durations come from tokens | stale | Closed: `AGENTS.md` item 3 and `DESIGN.md`, "Motion" now say which are literals |
| Paddings, heights and row layouts of Chip, School list, Detail card, Menu button | disconnected | They live in the prototype outside the repository; logged in `GAPS.md` |
| Which column holds what in a two-column panel; type token for a school name and a diploma | missing | Decide when the prototype is rebuilt on the tokens |
| Form and labels of the Theme toggle; which theme the last Sweep disc uses | missing | Logged in `GAPS.md` |
| Whether a mockup that makes "Now" pink overrides the first-chip-is-pink rule | missing | Question for Loan |
| How Tailwind 3 consumes `styles/tokens.css`; where new component files go | missing | Waits for the stack decision |

## Appendix: inventory

Captured on 2026-12-17, after the week1 files were written.

```text
root: .
git: yes (branch main, origin github.com/lcleris/LoanCLERIS-Portfolio)
gh-cli: installed, authenticated; repo lcleris/LoanCLERIS-Portfolio: permission ADMIN, archived false, default branch main protected false
archived-notice: none
package-manager: none
monorepo: none
package-files: 1 (package.json)
repo-kind: app (consumes a design system, in this repository or from a package)
package: package.json: not published; app framework next
framework: next ^16.0.8, react 18.2.0
styling: tailwind v3 (^3.1.8; entry styles/globals.css; config tailwind.config.js); css 2, scss/sass 0, less 0, stylus 0, css-modules 0
css-in-js: none by import; dependencies none
primitives: none
shadcn: no
docs: storybook no, stories 0, mdx files 0 (read them: docs or app content), docs frameworks none
generated: none detected; 0 files carry a generated marker; 0 files excluded from every count
token-source: styles/tokens.css tailwind.config.js
tokens-css: styles/tokens.css (58 names, 86 declarations)
tokens-tailwind-config: tailwind.config.js (theme: extend; theme.extend: boxShadow)
tokens-pipeline: none; tokens-studio none
themes: :root (3), color-scheme: light (2), prefers-color-scheme: light (1), color-scheme: dark (1), [data-theme="light"] (1), [data-theme="dark"] (1)
catalog: metadata sidecars 0, registry none, stories 0
lint: eslint none; biome none; stylelint none; restricted-import/syntax rules 0
lint-extends: none (a shared config is readable only with node_modules installed)
lint-plugins: eslint-config-next
lint-design-rules: none
format: postcss postcss.config.js
tests: none; files with screenshot or snapshot assertions 0; typecheck scripts none
ci: none
agent-files: AGENTS.md (47 lines); CLAUDE.md (imports @AGENTS.md, 1 lines)
design-files: DESIGN.md yes, GAPS.md yes, gap sections none
hooks: claude PreToolUse no; git hooks none
ui-code: components 13 (stories, tests and route files excluded), route files 1, stories 0, html 0, css 2, scss/sass 0, less 0
ui-dirs: components/Views(8), components/Comon(4), styles(2), pages(2)
stack-refs: tailwind-shadcn

# count-hardcoded: pattern matches, not violations
root: .
engine: rg
files-scanned: 20 source files; excluded: 0 generated files (detect-stack.sh generated:), vendored trees, minified files
tailwind: v3 detected; palette and arbitrary-value columns shown
token-sources: styles/tokens.css tailwind.config.js
legend: hex = #rgb to #rrggbbaa; colorfn = rgb() hsl() oklch() lab() lch() hwb() with a literal first argument (rgba($token, .5) and hsl(var(--x)) are not counted); named = CSS named colors in color properties; px, rem = non-zero literals; hex, px and rem also count values inside Tailwind arbitrary values; palette = raw Tailwind palette steps and white/black (text-gray-500, bg-white); arbcolor/arbvar/arblen/arbother = Tailwind arbitrary values holding a color, a var(), a length, anything else. Comments, Markdown code fences and lines defining a variable ($x:, --x:, @x:) are excluded from usage.

## totals
category      usage in-token-sources on-local-definitions
hex              26               35                  0
colorfn           1               12                  0
named             0                0                  0
px               24               10                  0
rem               0               13                  0
palette          23                0                  0
arbcolor         26                0                  0
arbvar            0                0                  0
arblen           23                0                  0
arbother          0                0                  0

## by directory (usage only, first two path segments)
dir                                   hex  colorfn    named       px      rem  palette arbcolor   arbvar   arblen arbother
components/Views                       16        0        0       16        0       12       15        0       15        0
styles                                  7        0        0        2        0        5        7        0        2        0
components/Comon                        2        0        0        6        0        5        2        0        6        0
pages                                   1        1        0        0        0        1        2        0        0        0

## palettes used (usage)
gray 11, white 7, black 4, slate 1

## repeated values (usage, 2 or more uses, top 15): a repeated literal is a candidate missing token
    20  hex       #f7ab0a                      in 9 files: components/Comon/ProjectsPresentation.tsx, components/Views/About.tsx, ...
     6  palette   text-gray-500                in 5 files: components/Comon/CardEducations.tsx, components/Comon/Title.tsx, ...
     5  arbcolor  border-[#F7AB0A]             in 2 files: components/Views/BackgroundCircle.tsx, styles/globals.css
     5  arbcolor  text-[#F7AB0A]               in 2 files: components/Views/Contact.tsx, styles/globals.css
     5  palette   bg-white                     in 2 files: components/Comon/Skill.tsx, components/Views/Experiences.tsx
     4  arbcolor  decoration-[#F7AB0A]         in 3 files: components/Comon/ProjectsPresentation.tsx, components/Views/About.tsx, ...
     4  arbcolor  scrollbar-thumb-[#F7AB0A]    in 3 files: components/Views/Educations.tsx, components/Views/Experiences.tsx, ...
     4  px        200px                        in 2 files: components/Comon/CardEducations.tsx, components/Views/BackgroundCircle.tsx
     3  arbcolor  border-[#333333]             in 1 file: components/Views/BackgroundCircle.tsx
     3  hex       #333333                      in 1 file: components/Views/BackgroundCircle.tsx
     3  palette   text-black                   in 2 files: components/Comon/Skill.tsx, components/Views/Contact.tsx
     3  px        500px                        in 2 files: components/Views/BackgroundCircle.tsx, styles/globals.css
     2  arbcolor  border-[#242424]             in 1 file: styles/globals.css
     2  arblen    h-[200px]                    in 2 files: components/Comon/CardEducations.tsx, components/Views/BackgroundCircle.tsx
     2  arblen    h-[500px]                    in 2 files: components/Views/BackgroundCircle.tsx, styles/globals.css

## top 15 files (usage, all categories)
    30 components/Views/BackgroundCircle.tsx
    23 styles/globals.css
    13 components/Comon/CardEducations.tsx
    13 components/Views/Contact.tsx
    13 components/Views/Experiences.tsx
     5 components/Views/Skills.tsx
     5 pages/index.tsx
     4 components/Views/Educations.tsx
     4 components/Views/Hero.tsx
     3 components/Comon/Skill.tsx
     3 components/Comon/Title.tsx
     3 components/Views/Header.tsx
     2 components/Comon/ProjectsPresentation.tsx
     2 components/Views/About.tsx

## token sources (matches here are definitions)
    61 styles/tokens.css (css: 58 names, 86 declarations)
     9 tailwind.config.js (tailwind-config: theme: extend; theme.extend: boxShadow)

## notes
arbitrary values reading runtime variables (--radix-*, --base-ui-*, --tw-*), not counted: 0
arbitrary values holding a CSS keyword (inherit, auto, none...), not counted: 0
files rendered outside the DOM (CSS variables unavailable, literals may be required): none
not counted by design: unitless numbers in JS style objects (fontSize: 13), spacing keys in JS size maps, values built at runtime

# component-usage: counts, not verdicts
root: .
ui-dir: components (first conventional directory with 3 or more component files)

## importers per component (distinct files, stories and tests excluded; inside = from components itself)
 outside   inside  component
       0        2  components/Comon/Skill.tsx
       0        2  components/Comon/Title.tsx
       0        1  components/Comon/CardEducations.tsx
       0        1  components/Comon/ProjectsPresentation.tsx
       0        1  components/Views/About.tsx
       0        1  components/Views/BackgroundCircle.tsx
       0        1  components/Views/Contact.tsx
       0        1  components/Views/Educations.tsx
       0        1  components/Views/Experiences.tsx
       0        1  components/Views/Header.tsx
       0        1  components/Views/Hero.tsx
       0        1  components/Views/Skills.tsx
components: 12; imported nowhere: 0; files importing components as a barrel: 1 (named imports through a barrel are not attributed to a component)

## raw elements outside components (component of the same name in components: yes or no)
none

## class strings with 4 or more classes repeated in 2 or more places (top 15): a repeated string is a candidate component
   3  "flex items-center space-x-5 justify-center"  in 1 file: components/Views/Contact.tsx
   3  "text-[#F7AB0A] h-7 w-7 animate-pulse"  in 1 file: components/Views/Contact.tsx
   2  "rounded-full bg-white/10 hover:bg-white/40 w-14 h-14 flex justify-center items-center cursor-pointer"  in 1 file: components/Views/Experiences.tsx

## files mixing semantic color utilities with raw palette steps (top 15)
none
semantic names read from: styles/tokens.css
```

### Verified corrections
- `detect-stack.sh: token-source: styles/tokens.css tailwind.config.js`: says two token sources; the files say one. `tailwind.config.js` extends `boxShadow` only, and `styles/tokens.css:1` declares itself the single source.
- `detect-stack.sh: themes:`: lists six selector matches; the files define two themes, dark on `:root` (`styles/tokens.css:6`) and light (`styles/tokens.css:81` and `styles/tokens.css:99`).
