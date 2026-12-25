import { defineConfig } from "oxfmt"

export default defineConfig({
  arrowParens: "always",
  bracketSameLine: false,
  bracketSpacing: true,
  endOfLine: "lf",
  ignorePatterns: [
    "dist/**",
    "src/cn/tables.ts",
    "src/paraglide/**",
    "src/routeTree.gen.ts",
    // The review build of the design, not production code (AGENTS.md).
    "prototype/**",
    // Written by the impeccable skill.
    ".impeccable/**",
    // The design-system documents and the token source keep the layout their author gave them:
    // DESIGN.md repeats token values as text, and a reformat would make the two differ.
    "**/*.md",
    "styles/tokens.css",
    // The copy of the old site. It goes away when the panels are ported.
    "i18n/**",
  ],
  jsxSingleQuote: false,
  printWidth: 80,
  quoteProps: "as-needed",
  semi: false,
  singleQuote: false,
  sortImports: {
    customGroups: [
      {
        elementNamePattern: ["react", "react/**"],
        groupName: "react-libs",
        modifiers: ["value"],
      },
      {
        elementNamePattern: ["@tanstack/**"],
        groupName: "tanstack-libs",
        modifiers: ["value"],
      },
    ],
    groups: [
      ["style", "side_effect"],
      { newlinesBetween: true },
      ["type", "type-external", "type-internal"],
      { newlinesBetween: true },
      "builtin",
      { newlinesBetween: true },
      "react-libs",
      "tanstack-libs",
      { newlinesBetween: true },
      "external",
      { newlinesBetween: true },
      "internal",
      "parent",
      "sibling",
      "index",
    ],
    ignoreCase: true,
    internalPattern: ["@/", "@assets/", "@styles/"],
    newlinesBetween: false,
    order: "asc",
  },
  sortPackageJson: true,
  tabWidth: 2,
  trailingComma: "es5",
  useTabs: false,
})
