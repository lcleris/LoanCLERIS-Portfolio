import { expect, test } from "bun:test"

import { createGestureDetector } from "./snap"

const swipe = (peak: number) => {
  const deltas = [0.1, 0.3, 0.6, 1, 1].map((part) => part * peak)

  for (let delta = peak; delta > 0.8; delta *= 0.93) {
    deltas.push(delta)
  }

  return deltas
}

const countGestures = (deltas: readonly number[], ms = 16) => {
  const starts = createGestureDetector()

  return deltas.filter((delta, i) => starts(delta, i * ms)).length
}

const MOMENTUM = swipe(60).slice(4)

test("the momentum of a swipe is no new gesture, even when a slow frame joins events", () => {
  expect(countGestures(MOMENTUM)).toBe(1)
  expect(
    countGestures(MOMENTUM.map((delta, i) => (i % 9 === 8 ? delta * 2 : delta)))
  ).toBe(1)
})

test("a second swipe in the momentum of the first is a new gesture", () => {
  expect(countGestures([...MOMENTUM.slice(0, 40), ...swipe(60)])).toBe(2)
})

test("a pause or the other way is a new gesture", () => {
  expect(countGestures([100, 100, 100], 400)).toBe(3)
  expect(countGestures([100, 100, 100], 60)).toBe(1)
  expect(countGestures([20, 18, -5, -9])).toBe(2)
})
