import type { Rest } from "./journey"

import { mix, nextEdge } from "./journey"

const PAUSE_MS = 150

const MIN_TRAVEL_PX = 8

const SAME_SWIPE_MS = 700

export const createGestureDetector = () => {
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

const staysInOneText = (scroll: number, edge: number, rests: readonly Rest[]) =>
  rests.some(
    ({ end, start }) =>
      Math.min(scroll, edge) >= start - 1 && Math.max(scroll, edge) <= end + 1
  )

export const listenToWheel = (
  rests: () => readonly Rest[],
  still: MediaQueryList
) => {
  const starts = createGestureDetector()
  let left = -Infinity
  let went = 0
  let spent = false
  let travel = 0

  const turn = (event: WheelEvent) => {
    if (still.matches || !isPlain(event)) {
      return
    }

    const { deltaY, timeStamp } = event
    const way = deltaY > 0 ? 1 : -1
    const all = rests()
    const edge = nextEdge(scrollY, all, way)
    const held = way === went && timeStamp - left < SAME_SWIPE_MS

    if (starts(deltaY, timeStamp) && !held) {
      spent = false
      travel = 0
    }

    if (edge === undefined) {
      return
    }

    // From the first event on: a browser that was let through once cannot be stopped later.
    event.preventDefault()

    if (spent) {
      return
    }

    travel += deltaY

    if (staysInOneText(scrollY, edge, all)) {
      const to = scrollY + deltaY

      spent = (edge - to) * way <= 0
      scrollTo({ behavior: "instant", top: spent ? edge : to })

      return
    }

    if (Math.abs(travel) >= MIN_TRAVEL_PX) {
      spent = true
      left = timeStamp
      went = way
      scrollTo({ behavior: "instant", top: edge })
    }
  }

  document.documentElement.dataset.snap = ""
  addEventListener("wheel", turn, { passive: false })

  return () => {
    removeEventListener("wheel", turn)
  }
}
