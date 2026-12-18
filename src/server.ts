import handler from "@tanstack/react-start/server-entry"

import { paraglideMiddleware } from "./paraglide/server.js"

export default {
  // The middleware reads the locale from the URL for the page being rendered. The handler gets
  // the original request: the router removes the locale prefix itself (router.tsx), and a
  // request the middleware had already rewritten would be redirected in a loop.
  fetch: async (request: Request) =>
    await paraglideMiddleware(
      request,
      async () => await handler.fetch(request)
    ),
}
