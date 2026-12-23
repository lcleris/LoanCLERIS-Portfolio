import type { CSSProperties, MouseEvent } from "react"

import { useId, useRef, useState } from "react"

import { Goo } from "../../goo/goo"
import { m } from "../../paraglide/messages.js"

const MERGE_MS = 200

const jump = () => {
  document.querySelector("#experience")?.scrollIntoView()
}

const DROP =
  "transition-transform duration-(--duration-move) ease-in-out motion-safe:pointer-fine:group-hover:translate-x-0.75 group-data-merged:-translate-x-5.5 group-data-merged:pointer-fine:group-hover:-translate-x-5.5"

export const DropletButton = () => {
  const gooId = useId()
  const drop = useRef<HTMLElement>(null)
  const [merged, setMerged] = useState(false)

  const goo: CSSProperties & Record<"--droplet-goo", string> = {
    "--droplet-goo": `url("#${gooId}")`,
  }

  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    const node = drop.current

    // A click made from the keyboard has no pointer detail: the jump is instant, and the native
    // hash navigation keeps focus where a keyboard user expects it.
    if (
      node === null ||
      event.detail === 0 ||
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
        data-merged={merged ? "" : undefined}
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
            className={`absolute inset-y-0 right-0 w-13.5 rounded-full bg-primary ${DROP}`}
            ref={drop}
          />
        </span>
        <span className="relative px-6 whitespace-nowrap">{m.intro_go()}</span>
        <span
          aria-hidden="true"
          className={`relative ml-1.75 grid w-13.5 place-items-center ${DROP}`}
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
      <Goo id={gooId} />
    </div>
  )
}
