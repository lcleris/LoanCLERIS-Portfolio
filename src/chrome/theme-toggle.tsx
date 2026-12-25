import type { Theme } from "@/theme/theme"
import type { ComponentProps } from "react"

import { useRef, useSyncExternalStore } from "react"

import { Toggle } from "@ui-sdk/react/toggle"

import { cn } from "@/cn/cn"
import { isKeyboardClick } from "@/keyboard-click/keyboard-click"
import { m } from "@/paraglide/messages.js"
import { sweep } from "@/sweep/sweep"
import { applyTheme, readTheme, subscribeTheme } from "@/theme/theme"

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

const ICON = "col-start-1 row-start-1 size-4 transition"

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark")

  const button = useRef<HTMLButtonElement>(null)

  const handlePressedChange: ComponentProps<
    typeof Toggle
  >["onPressedChange"] = (pressed, { event }) => {
    const next = pressed ? "light" : "dark"
    const box = button.current?.getBoundingClientRect()

    const apply = () => {
      applyTheme(next)
    }

    if (
      !(box && event) ||
      isKeyboardClick(event) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      apply()

      return
    }

    sweep(
      { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      apply,
      groundOf(next)
    ).catch(apply)
  }

  return (
    <Toggle
      aria-label={m.chrome_theme_light()}
      className="relative grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-card transition-transform duration-(--duration-press) ease-out-quad before:absolute before:-inset-1.25 active:scale-97 motion-reduce:transition-none"
      onPressedChange={handlePressedChange}
      pressed={theme === "light"}
      ref={button}
    >
      <svg
        aria-hidden="true"
        className={cn(ICON, "light:opacity-0 light:blur-xs")}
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
        className={cn(
          ICON,
          "opacity-0 blur-xs light:opacity-100 light:blur-none"
        )}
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
    </Toggle>
  )
}
