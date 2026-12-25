import type { CSSProperties, MouseEvent } from "react"

import { useId, useState } from "react"

import { cn } from "@/cn/cn"
import { GooFilter } from "@/goo/goo"
import { isKeyboardClick } from "@/keyboard-click/keyboard-click"
import { m } from "@/paraglide/messages.js"

const MERGE_MS = 200

const jump = () => {
  document.querySelector("#experience")?.scrollIntoView()
}

export function DropletButton() {
  const gooId = useId()
  const [merged, setMerged] = useState(false)

  const goo: CSSProperties & Record<"--droplet-goo", string> = {
    "--droplet-goo": `url("#${gooId}")`,
  }

  const drop = cn(
    "transition-transform duration-(--duration-move) ease-in-out",
    merged
      ? "-translate-x-5.5"
      : "motion-safe:pointer-fine:group-hover:translate-x-0.75"
  )

  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      isKeyboardClick(event) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    event.preventDefault()

    if (merged) {
      return
    }

    setMerged(true)

    setTimeout(() => {
      jump()
      setMerged(false)
    }, MERGE_MS)
  }

  return (
    <div className="flex enter-load flex-wrap items-center gap-x-6 gap-y-4 delay-200">
      <a
        className="group relative inline-flex h-13.5 items-center rounded-full font-medium text-primary-foreground transition-transform duration-(--duration-press) ease-out-quad active:scale-97 motion-reduce:transition-none motion-reduce:active:scale-100"
        href="#experience"
        onClick={go}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 filter-(--droplet-goo)"
          style={goo}
        >
          <i className="absolute inset-y-0 right-15.25 left-0 rounded-full bg-primary" />
          <i
            className={cn(
              "absolute inset-y-0 right-0 w-13.5 rounded-full bg-primary",
              drop
            )}
          />
        </span>
        <span className="relative px-6 whitespace-nowrap">{m.intro_go()}</span>
        <span
          aria-hidden="true"
          className={cn(
            "relative ml-1.75 grid w-13.5 place-items-center",
            drop
          )}
        >
          <svg
            className="size-4.5 transition-transform duration-(--duration-fast) ease-out motion-safe:pointer-fine:group-hover:translate-y-0.5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
          >
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </span>
      </a>
      <a
        className="inline-flex min-h-11 items-center font-medium text-muted-foreground underline decoration-faint underline-offset-4 transition-colors pointer-fine:hover:text-foreground"
        href="#contact"
      >
        {m.intro_quiet()}
      </a>
      <GooFilter id={gooId} />
    </div>
  )
}
