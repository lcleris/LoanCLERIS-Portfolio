# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring managers evaluating Loan Cleris for a front-end engineering role come first (confirmed by Loan, 2026-12-17). They arrive from a LinkedIn or CV link, on a laptop or a phone, and want to know within a minute what Loan does, where Loan works now and what came before.

Freelance clients with a project are a secondary audience.

## Product Purpose

A personal portfolio for Loan Cleris, software engineer with a full-stack culture. It presents Loan's current role, experience, education and stack, and gives one way to get in touch. Success is a visitor who makes contact: the email copied, or a click through to LinkedIn.

## Positioning

Loan trained and worked as a cook (FERRANDI Paris, the kitchens of TF1 Group) before moving to software. The path from the kitchen to the keyboard, and the discipline it left, is what another developer's portfolio cannot claim.

## Operating Context

- Two languages, English and French, with the same content in each.
- The site replaces two things: the code in this repository (the old portfolio) and the builder site currently live at loan-cleris.com.

## Capabilities and Constraints

- Five sections: intro, experience, background (education and the cooking story), stack, contact.
- Contact is by email (`loan.cleris@gmail.com`), LinkedIn, GitHub and Instagram. No contact form and no phone number.
- The site must be responsive (Loan, 2026-12-17).
- The stack is decided (Loan, 2026-12-18): TanStack Start with TanStack Router, on React 19, built with Vite. It replaces Next.js. The site is prerendered to static HTML at build time.
- Interactive components are built on UI SDK (`@ui-sdk/react`, unstyled, in beta), installed at one exact version.
- Lint and type check are oxlint with the ultracite and React Doctor rules, format is oxfmt, and fallow audits dead code. Every setting is in this repository (`oxlint.config.ts`, `oxfmt.config.ts`, `tsconfig.json`, `.fallowrc.jsonc`). The project depends on no private package (Loan, 2026-12-18: it is a personal project).
- The code is vertical: it is grouped by panel, never by kind of file (`AGENTS.md`, "Where a file goes").
- The package manager is bun (Loan, 2026-12-17).
- Styles are Tailwind 4 classes generated from the tokens (`styles/app.css`). The lint config requires Tailwind; Loan has not confirmed it (`GAPS.md`).
- Hostinger serves production at `loan-cleris.com`, and Vercel serves `staging` at `loan-cleris-portfolio.vercel.app` and builds no other branch (Loan, 2026-12-23). `staging` is the production branch of the Vercel project, so `vercel.json` sends `noindex` to keep that copy of the site out of search engines. A push to `main` runs `.github/workflows/publish.yml`, which builds the site and pushes the pages to the `hostinger` branch; Hostinger deploys that branch. Hostinger cannot build the site itself, because its build machine refuses the local connection the prerender needs. `vercel.json` sets the Vercel build: no framework preset, `bun run build`, static output in `dist/client`.
- The two languages are compiled by Paraglide (Loan, 2026-12-18). Each has its own URL, `/` in English and `/fr` in French, and both are prerendered. Loan has not confirmed the URL for each language (`GAPS.md`).
- Not decided: how the hero 3D scene is produced (see `GAPS.md`).
- The dates and the text of the six jobs are Loan's choice (2026-12-23). Framatome has no job of its own: its logo is an easter egg on the pool of the Orano room. The years at FERRANDI, 2014 to 2017, are those of Loan's LinkedIn profile.

## Brand Commitments

Stated by Loan during the redesign rounds of 2026-12-17:

- A Japan reference stays in the identity: the hanko seal reading クレリス is the logo and stamp, the name appears in katakana (ロアン・クレリス), and sakura is the recurring motif.
- Loan owns a pair of chopsticks engraved with the name in katakana, one word per stick. They may appear in the site.
- The dark theme is a dark gray, never near-black. A light theme exists too.
- Sections snap on scroll.
- From Liquid Glass UI, take the animations (the slide to confirm, the action button whose arrow merges into it), never the glass look.
- The ripple sweep is kept, and is also used for the change between dark and light theme.
- The hero idea Loan wants: a 3D scene of Loan at the desk, with sushi on the desk that leads to the past as a cook.
- Style references, as inspiration and never as a copy: craftz.dog (a playful 3D centrepiece) and douggentile.com (the portfolio of the designer Loan works with: material texture, visible structure, hard edges, real screenshots).

## Evidence on Hand

- Portrait: `assets/images/loan_portrait.jpg`, from the photo Loan gave on 2026-12-23. The one before, which only the prototype shows: `assets/images/loan_carre.jpeg`.
- Company banners: `assets/images/entreprises/` holds Candriam, Cognacq-Jay, Orano and TF1. None for Vertuoza or masana care.
- No photos of the schools (ESGI, EFFICOM, AFORP, FERRANDI Paris).
- Copy in both languages: `en.json` and `fr.json` in each ported panel of `src/panels/`, and `prototype/index.html` for the panels not ported yet. `i18n/_locale.json` is the copy of the old site, and the two disagree (`GAPS.md`, "Content").
- No testimonials, no client list, no project case studies. None may be invented.

## Product Principles

1. Recruiters first: role, current employer and the experience timeline are reachable in the first two sections.
2. The kitchen is part of the story, shown and not hidden.
3. Personal objects over stock decoration: the seal, the chopsticks, real photos.
4. English and French are equals; nothing ships in one language only.
5. Every section works on a phone.
