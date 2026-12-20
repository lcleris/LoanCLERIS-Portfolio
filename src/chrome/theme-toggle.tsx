import type { MouseEvent } from "react"

import { useSyncExternalStore } from "react"

import { m } from "../paraglide/messages.js"
import { sweep } from "../sweep/sweep"

type Theme = "dark" | "light"

// The theme the visitor sees is whatever styles/tokens.css resolved: the stored choice in
// `data-theme`, or the OS setting when there is none.
const readTheme = () =>
  getComputedStyle(document.documentElement).colorScheme === "light"
    ? "light"
    : "dark"

const subscribe = (onChange: () => void) => {
  const os = matchMedia("(prefers-color-scheme: light)")
  const attribute = new MutationObserver(onChange)

  attribute.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })

  os.addEventListener("change", onChange)

  return () => {
    attribute.disconnect()
    os.removeEventListener("change", onChange)
  }
}

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme

  try {
    localStorage.setItem("theme", theme)
  } catch {
    // Storage is blocked: the choice holds for this page only.
  }
}

// The ground of the other theme, read from the tokens without painting it: the attribute is back
// before the browser renders a frame.
const groundOf = (theme: Theme) => {
  const root = document.documentElement
  const stored = root.dataset.theme

  root.dataset.theme = theme

  const ground = getComputedStyle(root).getPropertyValue("--background")

  if (stored === undefined) {
    delete root.dataset.theme
  } else {
    root.dataset.theme = stored
  }

  return ground
}

const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
  const next = readTheme() === "dark" ? "light" : "dark"

  // DESIGN.md, "Motion": a keyboard-triggered change is instant, and reduced motion removes the
  // Sweep. A click made from the keyboard has no pointer detail.
  if (
    event.detail === 0 ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    applyTheme(next)

    return
  }

  const box = event.currentTarget.getBoundingClientRect()

  const apply = () => {
    applyTheme(next)
  }

  // A Sweep that breaks must not leave the visitor on the old theme.
  sweep(
    { x: box.left + box.width / 2, y: box.top + box.height / 2 },
    apply,
    groundOf(next)
  ).catch(apply)
}

// Both icons share one cell and cross-fade (DESIGN.md, "Motion": a fade stays under reduced motion).
const ICON = "col-start-1 row-start-1 size-4 transition"

// The icon is chosen in CSS: the page is prerendered, and no server knows the visitor's theme.
// The label is the one thing that waits for hydration.
export const ThemeToggle = () => {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark")

  return (
    <button
      aria-label={
        theme === "dark" ? m.chrome_theme_to_light() : m.chrome_theme_to_dark()
      }
      className="relative grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-card transition-transform duration-(--duration-press) ease-out-quad before:absolute before:-inset-1.25 active:scale-97 motion-reduce:transition-none"
      onClick={toggleTheme}
      type="button"
    >
      <svg
        aria-hidden="true"
        className={`${ICON} light:opacity-0 light:blur-xs`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
        viewBox="0 0 24 24"
      >
        <path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z" />
      </svg>
      <svg
        aria-hidden="true"
        className={`${ICON} opacity-0 blur-xs light:opacity-100 light:blur-none`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
        viewBox="0 0 24 24"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}
