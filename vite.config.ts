import { tanstackStart } from "@tanstack/react-start/plugin/vite"

import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { cn as mergeTables } from "cn/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    tailwindcss(),
    // Compiles the tokens of the theme into the merge tables of src/cn/cn.ts. The `gen` script of
    // package.json does the same for the lint, so its options must match these.
    mergeTables({
      content: ["src/**/*.{ts,tsx}"],
      css: "styles/app.css",
      out: "src/cn/tables.ts",
    }),
    // Every page is rendered to an HTML file at build time. No server renders a page per request.
    // The crawl reaches `/fr` through the language toggle of the top bar.
    tanstackStart({ prerender: { crawlLinks: true, enabled: true } }),
    // `compiler: true` runs the React Compiler. The lint preset assumes it: see oxlint.config.ts.
    viteReact({ compiler: true }),
    // One URL for each language: `/` in English, `/fr` in French. The `gen` script of
    // package.json compiles the same messages for the lint, so its strategy must match this one.
    paraglideVitePlugin({
      outdir: "./src/paraglide",
      project: "./project.inlang",
      strategy: ["url", "baseLocale"],
    }),
  ],
  // The aliases of tsconfig.json: `@/`, `@assets/`, `@styles/`.
  resolve: { tsconfigPaths: true },
})
