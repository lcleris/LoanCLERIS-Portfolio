import { createFileRoute } from "@tanstack/react-router"

import { BackgroundPanel } from "@/panels/background/background-panel"
import { ContactPanel } from "@/panels/contact/contact-panel"
import { ExperiencePanel } from "@/panels/experience/experience-panel"
import { IntroPanel } from "@/panels/intro/intro-panel"
import { StackPanel } from "@/panels/stack/stack-panel"

function Home() {
  return (
    <main>
      <IntroPanel />
      <ExperiencePanel />
      <BackgroundPanel />
      <StackPanel />
      <ContactPanel />
    </main>
  )
}

export const Route = createFileRoute("/")({ component: Home })
