import { createFileRoute } from "@tanstack/react-router"

import { IntroPanel } from "../panels/intro/intro-panel"

const Home = () => (
  <main>
    <IntroPanel />
  </main>
)

export const Route = createFileRoute("/")({ component: Home })
