import appCss from "@styles/app.css?url"

import type { ReactNode } from "react"

import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"

import { Chrome } from "@/chrome/chrome"
import { getLocale } from "@/paraglide/runtime.js"
import { Rooms } from "@/rooms/rooms"
import { RESTORE_THEME } from "@/theme/theme"

const TITLE = "Software Engineer Portfolio | Loan CLERIS"

const FONTS =
  "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Shippori+Mincho:wght@500;700&display=swap"

function RootDocument({ children }: { children: ReactNode }) {
  return (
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
}

function RootComponent() {
  return (
    <RootDocument>
      <Rooms />
      <Chrome />
      <Outlet />
    </RootDocument>
  )
}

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
      { title: TITLE },
      { content: TITLE, property: "og:title" },
    ],
    scripts: [{ children: RESTORE_THEME }],
  }),
})
