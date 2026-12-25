import { fileURLToPath } from "node:url"

import { defineConfig } from "oxlint"
import antiSlop from "ultracite/oxlint/anti-slop"
import core from "ultracite/oxlint/core"
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins"
import landmines from "ultracite/oxlint/landmines"
import react from "ultracite/oxlint/react"
import shadcn from "ultracite/oxlint/shadcn"
import tanstack from "ultracite/oxlint/tanstack"
import tanstackJsPlugins from "ultracite/oxlint/tanstack/js-plugins"

// ultracite 8.3 still names the four plugins that @interfere/landmines merged into one
// `landmines` plugin. oxlint loads a file once, so the four names cannot point at it: the rules
// move to the one name. Drop this once ultracite follows.
// `no-comments` is off: it bans the comment that states a constraint or a decision.
const landminesPreset = defineConfig({
  jsPlugins: [
    {
      name: "landmines",
      specifier: fileURLToPath(import.meta.resolve("@interfere/landmines")),
    },
  ],
  rules: {
    ...Object.fromEntries(
      Object.entries(landmines.rules ?? {}).map(([rule, setting]) => [
        rule.replace(/^landmines-[a-z]+\//u, "landmines/"),
        setting,
      ])
    ),
    "landmines/no-comments": "off",
  },
})

export default defineConfig({
  extends: [
    core,
    // Rejects TypeScript escape hatches: an unjustified assertion, a leaking `unknown`.
    antiSlop,
    // Rejects the shortcuts that turn a check green: a fixed sleep, a retried flake.
    landminesPreset,
    react,
    // Of ultracite's JS plugins, only React Doctor. The preset also holds github and sonarjs.
    selectJsPlugins(["react-doctor"]),
    // Rejects a Tailwind class outside the theme of styles/app.css.
    shadcn,
    tanstack,
    tanstackJsPlugins,
  ],
  // `prototype/` is the review build of the design, not production code (AGENTS.md).
  ignorePatterns: [
    "dist",
    "prototype",
    "src/cn/tables.ts",
    "src/paraglide",
    "src/routeTree.gen.ts",
  ],
  // The lint is also the type check.
  options: {
    reportUnusedDisableDirectives: "error",
    typeAware: true,
    typeCheck: true,
  },
  rules: {
    // The same limit as `health.maxCyclomatic` in .fallowrc.jsonc, so the editor reports what
    // the fallow audit blocks.
    complexity: ["error", { max: 15 }],
    // The `const X = {...}` with `type X = ...` pattern is valid TypeScript, and the type check
    // already reports a real duplicate.
    "eslint/no-redeclare": "off",
    "func-style": ["error", "declaration", { allowArrowFunctions: true }],
    "import/no-namespace": "error",
    "import/no-relative-parent-imports": "error",
    "max-depth": ["error", { max: 4 }],
    "no-inline-comments": ["error", { ignorePattern: "html" }],
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            importNames: ["default"],
            message:
              'Import React by name: `import { use, useState } from "react"`.',
            name: "react",
          },
          {
            message:
              "Import `cn` from src/cn/cn.ts: it knows the design tokens.",
            name: "cn",
          },
        ],
      },
    ],
    "no-use-before-define": "off",
    "prefer-destructuring": ["error", { array: false, object: true }],
    // The value of the last `.then()` in a chain goes nowhere, so only a callback in the middle
    // of a chain must return.
    "promise/always-return": ["error", { ignoreLastCallback: true }],
    // A named component is a `function` declaration (AGENTS.md, "Writing React"). The react
    // preset turns this rule off.
    "react/function-component-definition": [
      "error",
      {
        namedComponents: "function-declaration",
        unnamedComponents: "arrow-function",
      },
    ],
    "sort-keys": [
      "error",
      "asc",
      { allowLineSeparatedGroups: true, caseSensitive: false, natural: true },
    ],
    "typescript/prefer-nullish-coalescing": [
      "error",
      { ignorePrimitives: { boolean: true } },
    ],
    "unicorn/filename-case": ["error", { case: "kebabCase" }],
  },
  // oxlint reads `settings` from the root config only, never from a preset in `extends`.
  // React Doctor runs a rule only when the stack it needs is listed here. `ssr`: the build
  // renders every page to HTML, so the hydration rules apply. `react-compiler`: vite.config.ts
  // turns the compiler on, which makes the manual memoisation rules moot.
  settings: {
    ...jsPluginSettings,
    "react-doctor": {
      capabilities: [
        "react",
        "react:17",
        "react:18",
        "react:19",
        "react:19.2",
        "typescript",
        "react-compiler",
        "tanstack-start",
        "server-actions",
        "ssr",
      ],
      portedRuleMode: "curated",
    },
  },
})
