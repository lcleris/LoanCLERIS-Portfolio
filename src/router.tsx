import { createRouter } from "@tanstack/react-router"

import { deLocalizeUrl, localizeUrl } from "./paraglide/runtime.js"
import { routeTree } from "./routeTree.gen"

// The French pages live under `/fr`. The route files know no locale: the router removes the
// prefix on the way in and puts it back on the way out.
export const getRouter = () =>
  createRouter({
    rewrite: {
      input: ({ url }) => deLocalizeUrl(url),
      output: ({ url }) => localizeUrl(url),
    },
    routeTree,
  })
