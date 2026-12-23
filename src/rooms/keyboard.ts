import type { Rest } from "./journey"

import { copyOpacity, legAt, nextEdge, positionAt } from "./journey"
import { STOPS } from "./stops"

const KEEPS_PAGE_KEYS =
  "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='slider']"

// Space also presses these. PageUp and PageDown on them scroll the page.
const KEEPS_SPACE = `${KEEPS_PAGE_KEYS}, button, summary, [role='button'], [role='switch'], [role='checkbox'], [role='tab']`

const wayOf = ({ key, shiftKey }: KeyboardEvent) => {
  if (key === " ") {
    return shiftKey ? -1 : 1
  }

  if (shiftKey) {
    return null
  }

  if (key === "PageDown") {
    return 1
  }

  return key === "PageUp" ? -1 : null
}

/**
 * Keys and focus move from rest to rest: left to the browser, they stop between two stops,
 * where no text shows. Wheel and touch stay native.
 */
export const listenToKeyboard = (
  rests: () => readonly Rest[],
  still: MediaQueryList
) => {
  const listening = new AbortController()
  const { signal } = listening
  let aim = 0
  let held: Element | null = null

  const page = (event: KeyboardEvent) => {
    const { altKey, ctrlKey, defaultPrevented, key, metaKey, target } = event
    const way = wayOf(event)
    const keeps = key === " " ? KEEPS_SPACE : KEEPS_PAGE_KEYS

    if (
      way === null ||
      altKey ||
      ctrlKey ||
      metaKey ||
      defaultPrevented ||
      (target instanceof Element && target.closest(keeps))
    ) {
      return
    }

    const edge = nextEdge(scrollY, rests(), way)

    if (edge === undefined) {
      return
    }

    event.preventDefault()

    // A held key waits for the glide to arrive: a new one for each repeat would barely move.
    if (event.repeat && Math.abs(scrollY - aim) > 1) {
      return
    }

    aim = edge
    scrollTo({ behavior: still.matches ? "instant" : "smooth", top: edge })
  }

  const reveal = (target: HTMLElement) => {
    const section = target.closest<HTMLElement>("[data-stop]")
    const copy = section?.querySelector<HTMLElement>("[data-copy]")
    const index = STOPS.findIndex(({ id }) => id === section?.id)
    const all = rests()
    const rest = all[index]

    if (!(copy && rest)) {
      return
    }

    const leg = legAt(positionAt(scrollY, all), STOPS.length)

    if (copyOpacity(index, leg) === 1) {
      return
    }

    const low =
      target.getBoundingClientRect().bottom - copy.getBoundingClientRect().top >
      innerHeight

    scrollTo({ behavior: "instant", top: low ? rest.end : rest.start })
  }

  const show = ({ target }: FocusEvent) => {
    // A window that gets the focus back gives it to the same element again: the visitor may
    // have scrolled on since, so the page stays where it is.
    const back = target === held

    held = null

    if (
      back ||
      still.matches ||
      !(target instanceof HTMLElement && target.matches(":focus-visible"))
    ) {
      return
    }

    // The browser scrolls to what it focused only after this event.
    requestAnimationFrame(() => {
      reveal(target)
    })
  }

  addEventListener("keydown", page, { signal })
  addEventListener("focusin", show, { signal })
  addEventListener(
    "blur",
    () => {
      held = document.activeElement
    },
    { signal }
  )

  return () => {
    listening.abort()
  }
}
