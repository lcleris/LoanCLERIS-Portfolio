import type { CSSProperties, MouseEvent } from "react"

import { useId, useRef, useState } from "react"

import { Goo } from "../../goo/goo"
import { m } from "../../paraglide/messages.js"
import { sweep } from "../../sweep/sweep"

// The drop and the arrow slide into the body for this long before the Sweep starts. The
// prototype waits the same when it has no 3D board to play.
const MERGE_MS = 200

const jump = () => {
  document.querySelector("#experience")?.scrollIntoView({ behavior: "instant" })
}

// The Sweep starts at the drop, where it has got to once the merge has run.
const carry = async (drop: HTMLElement, arrive: () => void) => {
  await drop.animate([], MERGE_MS).finished

  const box = drop.getBoundingClientRect()

  await sweep(
    { x: box.left + box.width / 2, y: box.top + box.height / 2 },
    arrive
  )
}

const DROP =
  "transition-transform duration-(--duration-move) ease-in-out motion-safe:pointer-fine:group-hover:translate-x-0.75 group-data-merged:-translate-x-5.5 group-data-merged:pointer-fine:group-hover:-translate-x-5.5"

// DESIGN.md, "Components": the droplet button is the one filled action of the hero. It is a plain
// link to the experience panel, so the browser jumps there before hydration and without script.
// A pointer click takes over: the drop merges into the body, then the Sweep carries the page.
export const DropletButton = () => {
  const gooId = useId()
  const drop = useRef<HTMLElement>(null)
  const running = useRef(false)
  const [merged, setMerged] = useState(false)

  const goo: CSSProperties & Record<"--droplet-goo", string> = {
    "--droplet-goo": `url("#${gooId}")`,
  }

  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }

    // A click made from the keyboard has no pointer detail: the jump is instant, and the native
    // hash navigation keeps focus where a keyboard user expects it. The page's smooth scroll is
    // off for the one frame in which the browser performs it.
    if (event.detail === 0) {
      const root = document.documentElement

      if ("smoothScroll" in root.dataset) {
        delete root.dataset.smoothScroll
        requestAnimationFrame(() => {
          root.dataset.smoothScroll = ""
        })
      }

      return
    }

    const node = drop.current

    if (node === null) {
      return
    }

    event.preventDefault()

    if (running.current) {
      return
    }

    running.current = true
    setMerged(true)

    let arrived = false

    carry(node, () => {
      arrived = true
      jump()
    })
      .finally(() => {
        // A Sweep that did not run, or broke, must not strand the visitor on the hero.
        if (!arrived) {
          jump()
        }

        setMerged(false)
        running.current = false
      })
      .catch(reportError)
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
