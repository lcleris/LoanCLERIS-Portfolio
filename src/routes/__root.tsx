import appCss from "../../styles/app.css?url"

import type { ReactNode } from "react"

import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"

import { Chrome } from "../chrome/chrome"
import { getLocale } from "../paraglide/runtime.js"
import { Rooms } from "../rooms/rooms"

const FONTS =
  "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Shippori+Mincho:wght@500;700&display=swap"

// A stored theme is set on <html> before the first paint: the prerendered page cannot know it.
// The key and the attribute are the ones the theme toggle writes (src/chrome/theme-toggle.tsx).
const STORED_THEME =
  "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}"

// `suppressHydrationWarning`: that script adds `data-theme` to the element React hydrates.
const RootDocument = ({ children }: { children: ReactNode }) => (
  <html lang={getLocale()} suppressHydrationWarning>
    <head>
      <HeadContent />
    </head>
    <body>
      {children}
      <Scripts />
    </body>
  </html>
)

const RootComponent = () => (
  <RootDocument>
    <Rooms />
    <Chrome />
    <Outlet />
  </RootDocument>
)

export const Route = createRootRoute({
  component: RootComponent,
  head: () => ({
    links: [
      { href: "https://fonts.googleapis.com", rel: "preconnect" },
      {
        crossOrigin: "anonymous",
        href: "https://fonts.gstatic.com",
        rel: "preconnect",
      },
      { href: FONTS, rel: "stylesheet" },
      { href: appCss, rel: "stylesheet" },
      { href: "/favicon.ico", rel: "icon", sizes: "32x32" },
      { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
    ],
    meta: [
      { charSet: "utf-8" },
      {
        content: "width=device-width,initial-scale=1,viewport-fit=cover",
        name: "viewport",
      },
      { title: "Loan Cleris" },
    ],
    scripts: [{ children: STORED_THEME }],
  }),
})
