import { tanstackStart } from "@tanstack/react-start/plugin/vite"

import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    tailwindcss(),
    // Every page is rendered to an HTML file at build time. No server renders a page per request.
    // `/fr` is listed because no link reaches it until the language toggle is ported.
    tanstackStart({
      pages: [{ path: "/fr" }],
      prerender: { crawlLinks: true, enabled: true },
    }),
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
})
