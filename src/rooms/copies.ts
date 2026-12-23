import type { Leg } from "./journey"

import { clamp, copyOpacity, copyShift, legAt } from "./journey"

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

const shiftColumn = (copy: HTMLElement, y: number) => {
  const [column] = copy.children

  if (column instanceof HTMLElement) {
    put(column, y)
  }
}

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

export const createCopies = (copies: readonly HTMLElement[]) => {
  const listening = new AbortController()
  const { signal } = listening
  const bar = document.querySelector<HTMLElement>(".timeline")
  const list = bar?.querySelector<HTMLElement>("ol")
  const pins = copies.map(createPin)
  const pinList = list && createPin(list)

  const jobs = copies.map((copy) => bar?.parentElement?.contains(copy) === true)

  let lastInputWasTouch = false

  const hold = () => {
    lastInputWasTouch = false
  }

  addEventListener(
    "touchstart",
    () => {
      lastInputWasTouch = true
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

    const holdsPastJobs = holds && passes

    bar.style.overflow = holdsPastJobs ? "visible" : ""
    pinList(holdsPastJobs ? (_, height) => innerHeight - height : null)
    fade(list, holdsPastJobs ? shown : 1)
  }

  const drawCopy = (i: number, copy: HTMLElement, leg: Leg, page: Leg) => {
    const shown = copyOpacity(i, leg)

    pins[i]?.(
      shown > 0 && !lastInputWasTouch
        ? (top, height) => clamp(top, Math.min(0, innerHeight - height), 0)
        : null
    )
    shiftColumn(copy, copyShift(i, leg) * TRAVEL)

    return lastInputWasTouch ? Math.min(shown, copyOpacity(i, page)) : shown
  }

  const rest = (i: number, copy: HTMLElement) => {
    pins[i]?.(null)
    shiftColumn(copy, 0)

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

      drawBar(leg, !(lastInputWasTouch || still))
    },
    stop: () => {
      listening.abort()
    },
  }
}
