# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring managers evaluating Loan Cleris for a front-end engineering role come first (confirmed by Loan, 2026-12-17). They arrive from a LinkedIn or CV link, on a laptop or a phone, and want to know within a minute what Loan does, where Loan works now and what came before.

Freelance clients with a project are a secondary audience.

## Product Purpose

A personal portfolio for Loan Cleris, front-end engineer with a full-stack culture. It presents Loan's current role, experience, education and stack, and gives one way to get in touch. Success is a visitor who makes contact: the email copied, or a click through to LinkedIn.

## Positioning

Loan trained and worked as a cook (FERRANDI Paris, the kitchens of TF1 Group) before moving to software. The path from the kitchen to the keyboard, and the discipline it left, is what another developer's portfolio cannot claim.

## Operating Context

- Two languages, English and French, with the same content in each.
- The site replaces two things: the code in this repository (the old portfolio) and the builder site currently live at loan-cleris.com.

## Capabilities and Constraints

- Five sections: intro, experience, background (education and the cooking story), stack, contact.
- Contact is by email (`contact@loan-cleris.com`), LinkedIn, GitHub and Instagram. No contact form and no phone number.
- The site must be responsive (Loan, 2026-12-17).
- Not decided: the stack migration. The repository is Next.js Pages Router with React 18 and Tailwind 3. A move to the App Router, React 19 and Tailwind 4 was proposed and waits for Loan's decision, which Loan will take in a separate working session (2026-12-17).
- The package manager is bun (Loan, 2026-12-17).
- Not decided: how the hero 3D scene is produced (see `GAPS.md`).
- Not confirmed by Loan: the description and dates of the Vertuoza role, the end date at masana care, and the years at FERRANDI (the prototype says 2014 to 2017, the live site says 2017 to 2019).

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

- Portrait: `assets/images/loan_carre.jpeg`. Wider photos: `assets/images/loan_bg.jpeg`, `assets/images/loan_bg.jpg`.
- Company banners: `assets/images/entreprises/` holds Candriam, Cognacq-Jay, Framatome, Orano and TF1. None for Vertuoza or masana care.
- No photos of the schools (ESGI, EFFICOM, AFORP, FERRANDI Paris).
- Copy in both languages, including the cooking story: `i18n/_locale.json`.
- No testimonials, no client list, no project case studies. None may be invented.

## Product Principles

1. Recruiters first: role, current employer and the experience timeline are reachable in the first two sections.
2. The kitchen is part of the story, shown and not hidden.
3. Personal objects over stock decoration: the seal, the chopsticks, real photos.
4. English and French are equals; nothing ships in one language only.
5. Every section works on a phone.
