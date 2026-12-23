import type { Leg } from "./journey"

import { clamp, copyOpacity, copyShift, legAt } from "./journey"

/** The 20px an entrance may travel (DESIGN.md, "Motion"). */
const TRAVEL = 20

const put = (element: HTMLElement, y: number) => {
  const translate = y === 0 ? "" : `0 ${Math.round(y * 100) / 100}px`

  if (element.style.translate !== translate) {
    element.style.translate = translate
  }
}

const fade = (element: HTMLElement, shown: number) => {
  const opacity = String(Math.round(shown * 1000) / 1000)

  if (element.style.opacity !== opacity) {
    element.style.opacity = opacity
    element.style.pointerEvents = Number(opacity) > 0.5 ? "" : "none"
  }
}

/** The copy is held by its pin, so the column in it does the moving. */
const shift = (copy: HTMLElement, y: number) => {
  const [column] = copy.children

  if (column instanceof HTMLElement) {
    put(column, y)
  }
}

/** Holds an element of the page still in the window, wherever the page has gone. */
const createPin = (element: HTMLElement) => {
  let pin = 0

  return (wanted: ((top: number, height: number) => number) | null) => {
    if (wanted) {
      const { height, top } = element.getBoundingClientRect()

      pin += wanted(top, height) - top
    } else {
      pin = 0
    }

    put(element, pin)
  }
}

/**
 * The texts change with the rooms, not with the page: a wheel or a key moves the page at once,
 * and the text that leaves stays where it was read until it has faded. A finger holds the page
 * itself, so there the texts scroll.
 */
export const createCopies = (copies: readonly HTMLElement[]) => {
  const listening = new AbortController()
  const { signal } = listening
  const bar = document.querySelector<HTMLElement>(".timeline")
  const list = bar?.querySelector<HTMLElement>("ol")
  const pins = copies.map(createPin)
  const pinList = list && createPin(list)

  const jobs = copies.map((copy) => bar?.parentElement?.contains(copy) === true)

  let finger = false

  const hold = () => {
    finger = false
  }

  addEventListener(
    "touchstart",
    () => {
      finger = true
    },
    { passive: true, signal }
  )
  addEventListener("wheel", hold, { passive: true, signal })
  addEventListener("keydown", hold, { signal })

  const drawBar = (leg: Leg, holds: boolean) => {
    if (!(bar && list && pinList)) {
      return
    }

    const { from, to } = leg
    const passes = jobs[from] !== jobs[to]

    const shown =
      jobs[from] === true && jobs[to] === true
        ? 1
        : copyOpacity(jobs[from] === true ? from : to, leg)

    // The bar clips its list to the jobs: a list held past them has to show.
    bar.style.overflow = holds && passes ? "visible" : ""
    pinList(holds && passes ? (_, height) => innerHeight - height : null)
    fade(list, holds && passes ? shown : 1)
  }

  const drawCopy = (i: number, copy: HTMLElement, leg: Leg, page: Leg) => {
    const shown = copyOpacity(i, leg)

    // A text taller than the window is held at the end that was read.
    pins[i]?.(
      shown > 0 && !finger
        ? (top, height) => clamp(top, Math.min(0, innerHeight - height), 0)
        : null
    )
    shift(copy, copyShift(i, leg) * TRAVEL)

    // Under a finger the page is ahead of the rooms: a text is gone before it slides under the
    // top bar.
    return finger ? Math.min(shown, copyOpacity(i, page)) : shown
  }

  // Without motion the page scrolls as any page does.
  const rest = (i: number, copy: HTMLElement) => {
    pins[i]?.(null)
    shift(copy, 0)

    return 1
  }

  return {
    draw: (
      leg: Leg,
      { at, covered, still }: { at: number; covered: number; still: boolean }
    ) => {
      const page = legAt(at, copies.length)

      for (const [i, copy] of copies.entries()) {
        const shown = still ? rest(i, copy) : drawCopy(i, copy, leg, page)

        fade(copy, i === 0 ? shown * (1 - covered) : shown)
      }

      drawBar(leg, !(finger || still))
    },
    stop: () => {
      listening.abort()
    },
  }
}
