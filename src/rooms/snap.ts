import type { Rest } from "./journey"

import { mix, nextEdge } from "./journey"

const PAUSE_MS = 150

/** Less than this is a hand that rests on a trackpad. */
const MEANT = 8

/** A glide that something else stopped is given up after this. */
const GLIDE_MS = 1200

/**
 * A trackpad sends its momentum for a second after the fingers left. Returns whether a wheel
 * event starts a new gesture: after a pause, the other way, or when the wheel speeds up again.
 * The speed is averaged: a slow frame joins two events into one twice as large.
 */
export const createGesture = () => {
  let last = -Infinity
  let way = 0
  let fast = 0
  let slow = 0

  return (delta: number, now: number) => {
    const size = Math.abs(delta)
    const turned = Math.sign(delta) !== way
    const paused = now - last > PAUSE_MS

    last = now
    way = Math.sign(delta)

    if (paused || turned) {
      fast = size
      slow = size

      return true
    }

    fast = mix(fast, size, 0.5)
    slow = mix(slow, size, 0.1)

    if (fast > slow * 2 + 4) {
      slow = fast

      return true
    }

    return false
  }
}

const isPlain = ({ ctrlKey, defaultPrevented, deltaX, deltaY }: WheelEvent) =>
  !(ctrlKey || defaultPrevented) && Math.abs(deltaY) > Math.abs(deltaX)

/** Whether the scroll and the edge are in the same text, one taller than the window. */
const reads = (scroll: number, edge: number, rests: readonly Rest[]) =>
  rests.some(
    ({ end, start }) =>
      Math.min(scroll, edge) >= start - 1 && Math.max(scroll, edge) <= end + 1
  )

/**
 * One gesture is one stop. The browser does it for a finger (`data-snap` in app.css), but it
 * takes a notch of a wheel back to where it came from, so the wheel is moved here.
 */
export const listenToWheel = (
  rests: () => readonly Rest[],
  still: MediaQueryList
) => {
  const starts = createGesture()
  let aim: number | null = null
  let left = 0
  let spent = false
  let travel = 0

  const glides = (now: number) =>
    aim !== null && Math.abs(scrollY - aim) > 1 && now - left < GLIDE_MS

  const turn = (event: WheelEvent) => {
    if (still.matches || !isPlain(event)) {
      return
    }

    const { deltaY, timeStamp } = event
    const way = deltaY > 0 ? 1 : -1
    const all = rests()
    const edge = nextEdge(scrollY, all, way)
    const back = aim !== null && (aim - scrollY) * way < 0

    if (starts(deltaY, timeStamp) && (back || !glides(timeStamp))) {
      spent = false
      travel = 0
    }

    // At the end of the page the browser keeps its own bounce.
    if (edge === undefined) {
      return
    }

    // From the first event on: a browser that was let through once cannot be stopped later.
    event.preventDefault()

    if (spent) {
      return
    }

    travel += deltaY

    if (reads(scrollY, edge, all)) {
      const to = scrollY + deltaY

      // The gesture that reads a text stops at its end.
      spent = (edge - to) * way <= 0
      scrollTo({ behavior: "instant", top: spent ? edge : to })

      return
    }

    if (Math.abs(travel) >= MEANT) {
      spent = true
      aim = edge
      left = timeStamp
      scrollTo({ behavior: "smooth", top: edge })
    }
  }

  // Never removed: in development React starts a second stage before it stops the first.
  document.documentElement.dataset.snap = ""
  addEventListener("wheel", turn, { passive: false })

  return () => {
    removeEventListener("wheel", turn)
  }
}
