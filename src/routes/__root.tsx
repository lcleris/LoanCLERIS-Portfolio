import appCss from "../../styles/app.css?url"

import type { ReactNode } from "react"

import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router"

import { getLocale } from "../paraglide/runtime.js"

const FONTS =
  "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Shippori+Mincho:wght@500;700&display=swap"

const RootDocument = ({ children }: { children: ReactNode }) => (
  <html lang={getLocale()}>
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
    ],
    meta: [
      { charSet: "utf-8" },
      {
        content: "width=device-width,initial-scale=1,viewport-fit=cover",
        name: "viewport",
      },
      { title: "Loan Cleris" },
    ],
  }),
})
