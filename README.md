# Loan Cleris | Portfolio

The portfolio of Loan Cleris, front-end engineer. `PRODUCT.md` says who it is for, `DESIGN.md` holds the design system, and `AGENTS.md` holds the rules for working in the repository.

## Install

```sh
bun install
```

## Run

```sh
bun run dev       # the dev server
bun run build     # static HTML in dist/client
bun run check     # format, lint and type check, test, fallow, build
bun run doctor    # React Doctor
```

## Stack

TanStack Start and TanStack Router on React 19, Tailwind 4 on the tokens of `styles/tokens.css`, Paraglide for English at `/` and French at `/fr`, built with Vite and bun. Lint is oxlint with the ultracite and React Doctor rules, format is oxfmt, and fallow finds dead code and imports from one panel into another.

`prototype/index.html` is the review build of the design. Open it in a browser.
