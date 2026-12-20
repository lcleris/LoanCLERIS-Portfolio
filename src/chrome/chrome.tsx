import { useEffect, useState } from "react"
import { ScriptOnce } from "@tanstack/react-router"

import { PANELS } from "../frame/panels"
import { Hanko } from "../hanko/hanko"
import { m } from "../paraglide/messages.js"
import { LanguageToggle } from "./language-toggle"
import { ThemeToggle } from "./theme-toggle"

type PanelId = (typeof PANELS)[number]

// Messages are read through thunks: the page is prerendered once for each locale.
const LABELS: Record<PanelId, () => string> = {
  background: () => m.background_title(),
  contact: () => m.contact_title(),
  experience: () => m.experience_title(),
  intro: () => m.chrome_intro(),
  stack: () => m.stack_title(),
}

// The prerendered pager marks the intro. A page opened on a hash, `/fr#background` after a
// language change, would show that dot until hydration: this runs right after the pager is
// parsed and marks the dot of the hash, before the first paint. The dots carry
// `suppressHydrationWarning` for that reason.
const MARK_HASH_DOT =
  '{const d=[...document.currentScript.previousElementSibling.children],t=d.find(a=>a.hash===location.hash);if(t)for(const a of d)a===t?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")}'

const PRESS =
  "transition-transform duration-(--duration-press) ease-out-quad active:scale-97 motion-reduce:transition-none"

// The panel that crosses the middle of the viewport. One observer feeds the pager and the
// language links.
const usePanelInView = () => {
  const [inView, setInView] = useState<PanelId>("intro")

  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = PANELS.find((panel) => panel === entry.target.id)

          if (entry.isIntersecting && id) {
            setInView(id)
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    )

    for (const id of PANELS) {
      const section = document.querySelector(`#${id}`)

      if (section) {
        spy.observe(section)
      }
    }

    return () => {
      spy.disconnect()
    }
  }, [])

  return inView
}

// DESIGN.md, "Layout": the top bar and the pager are the only fixed elements. Every control is a
// link or a button that works before hydration; scrolling to a panel is the browser's own.
export const Chrome = () => {
  const inView = usePanelInView()

  // styles/app.css scrolls smoothly once this is set. A page opened on a hash, `/fr#background`
  // after a language change, has jumped to its panel by then: it must not travel there.
  useEffect(() => {
    document.documentElement.dataset.smoothScroll = ""
  }, [])

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 z-30 bar-top">
        <div className="wrap flex items-center justify-between py-4">
          <a
            aria-label={m.chrome_top()}
            className={`pointer-events-auto relative block before:absolute before:-inset-1 ${PRESS}`}
            href="#intro"
          >
            <Hanko className="size-9" />
          </a>
          <div className="pointer-events-auto flex items-center gap-2">
            <LanguageToggle hash={inView === "intro" ? "" : `#${inView}`} />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <nav
        aria-label={m.chrome_sections()}
        className="fixed top-1/2 z-30 grid -translate-y-1/2 pager-edge"
      >
        {PANELS.map((id) => (
          <a
            aria-current={id === inView ? "true" : undefined}
            aria-label={LABELS[id]()}
            className={`relative grid h-7.5 w-5.5 place-items-center before:absolute before:-inset-y-1.75 before:-right-1 before:-left-4.5 ${PRESS}`}
            href={`#${id}`}
            key={id}
            suppressHydrationWarning
          >
            <i className="h-5.5 w-1.5 rounded-full bg-faint pager-dot" />
          </a>
        ))}
      </nav>
      <ScriptOnce>{MARK_HASH_DOT}</ScriptOnce>
    </>
  )
}
