---
name: Loan Cleris portfolio
description: A night-sakura portfolio on dark gray, built from real objects and hard frames.
colors:
  background: "#222224"
  foreground: "#F5F5F4"
  card: "#2B2B2E"
  muted-foreground: "#A9A9B1"
  faint: "#6E6E77"
  primary: "#F5F5F4"
  primary-foreground: "#222224"
  brand: "#FFB7C9"
  sakura: "#FFB7C9"
  sakura-foreground: "#4A1226"
  hanko: "#E5484D"
  background-light: "#FAFAF9"
  foreground-light: "#18181B"
  card-light: "#F0F0EF"
  muted-foreground-light: "#63636B"
  brand-light: "#BF3D69"
  hanko-light: "#D13438"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(4.6rem, 14vw, 12.5rem)"
    fontWeight: 600
    lineHeight: 0.86
    letterSpacing: "-0.06em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5.6vw, 4.6rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.05em"
  title:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 4vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.045em"
  body:
    fontFamily: "Atkinson Hyperlegible Next, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  full: "999px"
spacing:
  unit: "4px"
  gutter: "clamp(20px, 5vw, 56px)"
  container: "76rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    height: "3.375rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sm}"
  chip-lead:
    backgroundColor: "{colors.sakura}"
    textColor: "{colors.sakura-foreground}"
    rounded: "{rounded.sm}"
---

# Design System: Loan Cleris portfolio

**Agents: read this file before writing any UI code.** It is the design language of this repository: every token with its value in each theme and its usage. A value without a usage is a palette. A value with a usage is a decision.

Status of this file (2026-12-17): the colours, type, motion and components marked `prototype` come from the third prototype Loan reviewed, rebuilt on these tokens in `prototype/`. The frame rules in "Layout" and "Shapes" (rails, hatch, grain, 4px corners), the Theme toggle and the Photo backdrop are built there and have not been reviewed by Loan yet. They are validated, or changed here, after that review.

## Quick rules

- Token source: `styles/tokens.css`. In React code a token is a Tailwind class (`bg-card`, `text-display`, `rounded-sm`); `styles/app.css` lists the tokens Tailwind may use. In CSS, read values with `var(--token)`.
- Never write hex, `rgb()`, `hsl()` or `oklch()` outside `styles/tokens.css`. The one exception is listed under "Warnings agents need".
- Match on usage, never on the nearest number. A design value of `#A9A9B1` maps to the token whose usage fits, even when another token has that exact value.
- When no token or component fits the usage, stop and add a line to `GAPS.md` (see `AGENTS.md`). Never write a literal, never build a substitute.
- The old site's values are not tokens: `#F7AB0A`, `rgb(36,36,36)`, `#333333`, `text-gray-500`.

## Overview

Yozakura: cherry blossoms viewed at night. A dark gray ground, large quiet type, and one blossom pink. The page is built like a set of framed objects, with its structure left visible: container rails, hatched separators, hard 4px corners. Colour and softness are spent in few places, on purpose: the blossom pink as whole fields, the round "liquid" shape on the two controls that move like liquid.

What the visitor meets are real things from Loan's life: the hanko seal, the engraved chopsticks, photos of the places worked and studied in. Decoration that could sit on anyone's site is refused.

Mode: Experience (a portfolio), with recruiters as the first reader, so every panel still answers a factual question at a glance.

## Colors

Strategy: restrained. Neutral grays, one blossom pink, and a seal red that belongs to the logo alone.

| Token | Dark (default) | Light | Usage |
| --- | --- | --- | --- |
| `--background` | `#222224` | `#FAFAF9` | Page ground. Also the colour a photo fades into at the bottom of a panel. Never for raised surfaces. |
| `--foreground` | `#F5F5F4` | `#18181B` | Primary text and icons on `--background` and `--card`. |
| `--card` | `#2B2B2E` | `#F0F0EF` | Raised surfaces: detail cards, the slider track, the language and theme toggles. |
| `--muted-foreground` | `#A9A9B1` | `#63636B` | Secondary text: ledes, descriptions, dates, labels. |
| `--faint` | `#6E6E77` | `#B4B4BC` | Unselected items in a list of titles, inactive pager dots, decorative marks. Never for text a visitor must read. |
| `--border` | `rgba(255,255,255,.12)` | `rgba(9,9,11,.12)` | Hairlines: container rails, row dividers, card outlines, hatch lines. Never for focus. |
| `--fill` | `rgba(255,255,255,.08)` | `rgba(9,9,11,.06)` | Background of a secondary chip or tag. |
| `--primary` | `#F5F5F4` | `#18181B` | Fill of the main action of a panel (the droplet button) and of the slider thumb. At most one filled action per panel. |
| `--primary-foreground` | `#222224` | `#FAFAF9` | Text and icons on `--primary`. |
| `--brand` | `#FFB7C9` | `#BF3D69` | Text and thin marks in the brand colour: one emphasised phrase per panel, the active marker of a list, Japanese labels, the focus ring. |
| `--sakura` | `#FFB7C9` | `#FFB7C9` | Filled blossom surfaces: the slider fill, the first chip of a card, the active pager dot, blossoms and petals. |
| `--sakura-foreground` | `#4A1226` | `#4A1226` | Text on `--sakura`. |
| `--hanko` | `#E5484D` | `#D13438` | The hanko seal, as logo and as stamp. Nothing else is red. |
| `--glow` | `rgba(255,183,201,.18)` | `rgba(255,143,171,.3)` | One soft halo behind the hero showpiece. One per page. |
| `--branch` | `#5E4A54` | `#33262D` | The ink of the sakura branch drawing. |
| `--sweep-1`, `--sweep-2`, `--sweep-3` | `#FFE3EA`, `#FFC2D1`, `#FF9FB8` | same | The three rings of the Sweep, in this order, followed by `--background`. |

Declared contrast on `--background` (computed from the values above, not from a render): `--foreground` 14.6:1 dark, 17.0:1 light; `--muted-foreground` 6.8:1 dark, 5.7:1 light; `--brand` 9.7:1 dark, 4.9:1 light. `--muted-foreground` on `--card` is 6.0:1 dark, 5.2:1 light. `--sakura-foreground` on `--sakura` is 9.2:1. `--faint` is 3.1:1 dark and 2.0:1 light, which is why it never carries text a visitor must read.

Themes: dark and light. With no stored choice the page follows the OS setting. The theme toggle sets `data-theme` on `<html>` and stores the choice.

## Typography

Three families: Atkinson Hyperlegible Next (Loan, 2026-12-23) for everything in Latin script, Geist Mono for labels and numbers, Shippori Mincho for Japanese only.

| Token | Size / line height / tracking / weight | Usage |
| --- | --- | --- |
| `--text-display` | `clamp(4.6rem,14vw,12.5rem)` / `.86` / `-.06em` / 600 | The name in the hero. Once per page. |
| `--text-headline` | `clamp(2.2rem,5.6vw,4.6rem)` / `1.02` / `-.05em` / 500 | The one statement of a panel ("From the kitchen to the keyboard."). At most one per panel. |
| `--text-title` | `clamp(1.7rem,4vw,3.25rem)` / `1.1` / `-.045em` / 500 | Items in a list of names: companies in the experience list. |
| `--text-lead` | `1.125rem` / `1.6` | The paragraph that follows a display or headline. |
| `--text-body` | `1rem` / `1.6` | Running text, links, buttons. |
| `--text-small` | `.875rem` / `1.5` | Captions, chips, the footer. |
| `--text-label` | `.75rem` / `1.4` / `.06em` / 500, Geist Mono | Eyebrows, section numbers, years. Years use `font-variant-numeric: tabular-nums`. |
| `--tracking-kana` | tracking `.32em` | The name in katakana above the name in the hero. Once per page. |
| `--tracking-ja-label` | tracking `.08em` | The two-character Japanese label of an eyebrow. |

- Body text is at most 34rem wide.
- `--font-jp` is set only on elements with `lang="ja"`. Japanese is used for the name in katakana, the seal, and one two-character label per panel eyebrow. No Japanese heading, no decorative kanji at display size.
- Headlines use `text-wrap: balance`.

## Layout

- The page is five panels: intro, experience, background, stack, contact. Each panel is `min-height: var(--panel-h)`, content vertically centred, padding `5.5rem` top and `3.5rem` bottom.
- Scroll snap: one gesture is one stop, at every window size. A finger is snapped by native CSS: `y mandatory` on `<html>`, and each stop has `scroll-snap-align: start` and `scroll-snap-stop: always`. A wheel or a trackpad is moved by `src/rooms/snap.ts`, because the browser takes one notch of a wheel back to where it came from. A text taller than the window scrolls to its end before the next stop. Under reduced motion nothing snaps. No scroll library, and no other wheel or scroll listener that moves the page.
- Content sits in a container `var(--container)` wide with side padding `max(var(--gutter), env(safe-area-inset-left))` and the same on the right.
- Spacing uses multiples of `var(--spacing)` (4px): 1, 2, 3, 4, 6, 8, 12, 16, 24. Fluid gaps between columns use `clamp()` with both ends on that scale.
- One breakpoint: `--breakpoint-wide` (821px). The class variants are `wide:` from 821px and `max-wide:` at 820px and below. From `wide` a panel may use two columns; below it every panel is one column. In a `.css` file, write `@media (width >= theme(--breakpoint-wide))`.
- `--display-offset` (`-.05em`) is the left margin of the name in the hero, so the stem of the L sits on the container edge. No other use.
- Every panel is checked at 360px, 390px, 820px and 1280px wide. No horizontal scroll at 360px. Interactive targets are at least 44px by 44px.
- Fixed chrome: a top bar (seal logo left; language toggle and theme toggle right) and a pager of five dots on the right edge. Nothing else is fixed.
- Rails (built in `prototype/`, not reviewed): the left and right edges of the container carry a 1px `--border` line running the full height of the page, from `wide`.
- Hatch (built in `prototype/`, not reviewed): when two blocks stack inside a panel, the gap between them is a strip 12px high filled with `repeating-linear-gradient(135deg, var(--border) 0 1px, transparent 1px 6px)`.
- Photo backdrop (built in `prototype/`, not reviewed): the experience and background panels show a photo of the selected company or school behind their content. The photo covers the panel, sits under the text, and dissolves into `--background` towards the bottom, with the blur increasing towards the bottom edge. Opacity, blur radius and fade height are proposals; see `GAPS.md`.

## Elevation & Depth

Flat. No `box-shadow` for elevation anywhere. Depth comes from tone (`--card` on `--background`), from a 1px `--border` outline, and from layering (a photo behind text, the branch behind the showpiece). The single soft light on the page is `--glow` behind the hero showpiece.

The ground is flat: no grain and no noise (Loan, 2026-12-23).

## Shapes

- `--radius-sm` (4px): every frame. Cards, photos, chips, menu buttons, the seal stamp's backing.
- `--radius-full`: only the controls that behave like liquid or slide: the droplet button, the slide-to-copy track and thumb, the language and theme toggles, pager dots. The portrait is a full circle (the moon).
- No other radius exists. A card with a pill radius or a button with an 8px radius is refused.
- Outlines are 1px `--border`, drawn inside the box.

## Motion

Load the `animate` skill before writing any animation, `gesture-ui` for anything dragged, `scroll-animations` for anything tied to scroll. Where a number below differs from a skill default, the number below wins. A duration in this table that has no token (70ms, 100ms, 110ms, 320ms, 400ms) is written as that literal.

| Rule | Value |
| --- | --- |
| Entering and leaving | `var(--ease-out)`. |
| Moving something already on screen | `var(--ease-in-out)`, `var(--duration-move)` (300ms). |
| Colour and opacity state changes | `ease`, `var(--duration-fast)` (200ms). |
| Press feedback on every pressable element | `transform: scale(.97)`, `var(--duration-press)` (150ms), `var(--ease-out-quad)`. |
| Refused timing functions | `ease-in` everywhere; `linear` except on the spinner and the label shimmer. |
| Animated properties | `transform`, `opacity`, `clip-path`, `filter`. `transition: all` is refused. |
| Entrances | Start from `opacity: 0` with `translateY` of at most 20px, or `scale` of at least `.96`. Never from `scale(0)`. |
| Panel entrance | Once per panel, the first time it reaches 20% visibility. `var(--duration-enter)` (700ms), at most three staggered groups, 100ms apart. |
| Content swap (experience detail) | Old content leaves in 110ms, new content enters in 320ms. |
| Keyboard-triggered changes | Instant: 0ms. |
| Hover effects | Only inside `@media (hover: hover) and (pointer: fine)`. |
| Drag | The element follows the pointer 1:1. Past its bounds it moves at 20% of the pointer, at most 12px. On release it continues on a spring seeded with the release velocity, and can be caught again mid-flight. |
| Slide to copy, confirm threshold | Released at 90% of the track or more, or past 50% with a velocity of at least 0.6px/ms. |
| Sweep | Three rings and a final disc of `--background` grow from the origin point: 620ms each, 70ms apart, `var(--ease-in-out)`. |
| Reduced motion | Fades of at most 400ms stay. Translation, scale, the Sweep, falling petals and the showpiece's idle rotation are removed. |

The Sweep is used in exactly two places: leaving the hero for another panel, and changing theme. A third use needs a `GAPS.md` line first.

## Components

Status: `prototype` exists in `prototype/`, a build made for review, and not yet in the site's code. `missing` is designed in words only, or not at all. `stable` (none yet) exists in repository code. A `missing` component is never substituted: log the need in `GAPS.md`.

| Component | Type | Status | Usage |
| --- | --- | --- | --- |
| Panel | layout | prototype | One of the five snapping sections. Holds one eyebrow and at most one headline. |
| Eyebrow | text | prototype | Opens panels two to five: section number, two-character Japanese label, section name, then a rule to the container edge. |
| Hanko | brand | prototype | The seal reading クレリス. Logo in the top bar (links to the top), stamp on the portrait, and icon of the browser tab (`public/favicon.svg`, with a `.ico` copy). Colour `--hanko`. No other use. |
| Moon portrait | media | prototype | Loan's photo cropped to a circle, with the Hanko stamp overlapping its edge. Once per page. |
| Language toggle | control | prototype | EN and FR, two segments with a lens that slides to the active one. In the top bar. |
| Theme toggle | control | prototype | Switches dark and light from the top bar. The change is carried by the Sweep, starting at the toggle. Not reviewed by Loan. |
| Pager | navigation | prototype | Five dots on the right edge; the active one is longer and `--sakura`. |
| Droplet button | control | prototype | The main action of the hero. The arrow is a separate drop that merges into the body on press. One per page. |
| Text link | control | prototype | Every other action: `--foreground` or `--muted-foreground` text with an underline, external links end with ↗. |
| Slide to copy | control | prototype | Copies the email address in the contact panel. Track becomes a ring while copying, then shows the address and a check. Keyboard: arrows move a tenth, End, Enter and Space confirm. |
| Sweep | transition | prototype | See Motion. Its discs are circles of any size, so they use `border-radius: 50%`. |
| Experience list | pattern | prototype | Company names in `--text-title` as vertical tabs, selected one in `--foreground` with a `--brand` marker, others in `--faint`. |
| Detail card | surface | prototype | `--card` surface beside the experience list: chips, then one paragraph. |
| Chip | text | prototype | A fact about an entry (dates, sector, city). The first chip of a card is `--sakura` with `--sakura-foreground` text; the others are `--fill` with `--foreground` text. All chips are `--text-small`. |
| School list | pattern | prototype | Rows of years, school and diploma separated by `--border` lines. |
| Photo backdrop | media | prototype | See Layout. Needed by the experience and background panels. Not reviewed by Loan. |
| Sakura branch | illustration | prototype | The blossom branch drawn on a canvas from a fixed seed, top right of the hero. Once per page. |
| Petals | illustration | prototype | Between 9 and 22 petals falling across the page, on one fixed canvas behind the content. |
| Sushi board | showpiece | prototype | The 3D board with the engraved chopsticks. Loan wants the sushi kept as the link to the cooking past, placed on the desk of the Desk scene. Not ported to the site: Loan refused it as the hero showpiece (2026-12-20). |
| Desk scene | showpiece | missing | The hero centrepiece Loan asked for: Loan at the desk in 3D. How the model is made is not decided. |
| Menu button | control | prototype | A 4px-cornered outlined button with a number label and a name; used under the showpiece as its keyboard-reachable twin. |

## Do's and Don'ts

Do:

- Show real things: the seal, the chopsticks, photos of real places, real copy (`GAPS.md`, "Content", says where it lives).
- Leave structure visible: rails, rules, hatch, numbered eyebrows.
- Spend pink as a field or as one phrase per panel.
- Keep one filled action per panel; everything else is a text link.
- State facts a recruiter can check: employer, years, city.

Don't:

- No glass: no `backdrop-filter` on surfaces, no translucent frosted cards.
- No gradient text, no neon or coloured `box-shadow`, no glow apart from the single `--glow`. One exception, inside the 3D scene: the logos of the companies are neon signs on the walls of their rooms (`src/rooms/signs.ts`), and the frames of the car posters light as neon tubes (`src/rooms/posters.ts`). The page around the scene has none.
- No pill-shaped cards, no rounded-square icon tiles, no grid of identical feature cards.
- No skill percentages or progress bars, no typewriter effect, no star ratings.
- No emoji as icons, no stock illustration, no invented testimonial, client or project.
- No red apart from the seal. No amber: the old site's `#F7AB0A` is gone.
- No Japanese used as decoration at display size.
- No second 3D scene, no second blossom branch, no second halo.

## Warnings agents need

- Tailwind's own palette, type scale, radii, shadows, easings and breakpoints are removed in `styles/app.css`. A class such as `bg-red-500`, `rounded-lg` or `md:flex` does not exist, and the lint fails it.
- `--breakpoint-wide` is the one token whose value is written in `styles/app.css` and not in `styles/tokens.css`: a media query cannot read a CSS variable, so Tailwind needs the literal.
- WebGL cannot read CSS custom properties. A three.js scene file may hold literal colours for its materials, in that file only. Colours shared with the page (the blossom pink, the menu dots that match the pieces) are read once from `getComputedStyle(document.documentElement)`, never retyped.
- The `light:` class variant holds exactly where the light values of `styles/tokens.css` hold. Use it for what differs between the themes, such as the icon of the Theme toggle. The pages are prerendered, so React cannot know the theme when the HTML is written.
- `--sakura` and `--brand` hold the same value in the dark theme and different values in the light theme. Choose by usage: `--sakura` fills a surface, `--brand` colours text and thin marks.
- `--faint` fails contrast for reading text in both themes. A date, a label or a link in `--faint` is a defect; use `--muted-foreground`.
- The two light-theme blocks in `styles/tokens.css` hold the same values twice. A change to one is made to both in the same edit.
- Rails, hatch, the 4px frame radius and the Photo backdrop have not been seen by Loan in a build. Do not treat them as settled when Loan's feedback contradicts them.
