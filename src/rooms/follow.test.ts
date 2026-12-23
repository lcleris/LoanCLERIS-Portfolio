import { expect, test } from "bun:test"

import { followPage } from "./follow"
import { STOPS } from "./stops"

const RESTS = STOPS.map((_, i) => ({ end: i * 1000, start: i * 1000 }))

test("a glide of the browser to the top is one change of room, not two", () => {
  globalThis.scrollY = 7000

  const journey = followPage(() => RESTS)
  const start = performance.now() + 1000

  for (let ms = 0; ms <= 2600; ms += 16) {
    globalThis.scrollY = Math.max(0, 7000 * (1 - ms / 300))
    journey.step(start + ms, false)
  }

  const { from, to, way } = journey.leg()

  expect(way < 0.5 ? from : to).toBe(0)
})
