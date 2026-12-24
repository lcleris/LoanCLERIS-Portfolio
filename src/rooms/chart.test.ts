import { expect, test } from "bun:test"

import {
  createChartKeys,
  heightOf,
  HITS_AT,
  landsAt,
  LAUNCH_AT,
} from "./chart-keys"
import { BARS, FIGURES, KEYS, makePose, poseKey } from "./keys"

const TIME = 1.9
const END = 12_200

const keysAt = (at: number) => {
  const { figure, set } = createChartKeys()

  set(at)

  return Array.from({ length: KEYS }, (_, i) => {
    const pose = makePose()

    poseKey(figure, i, TIME, false, pose)

    return pose
  })
}

test("the bars end as they began", () => {
  const rest = makePose()

  for (const at of [0, END]) {
    for (const [i, { place, size, turn }] of keysAt(at).entries()) {
      poseKey(FIGURES.chart, i, TIME, false, rest)
      expect(place.distanceTo(rest.place)).toBeCloseTo(0)
      expect(size.distanceTo(rest.size)).toBeCloseTo(0)
      expect(turn.angleTo(rest.turn)).toBeCloseTo(0)
    }
  }
})

test("the arrow never has to hop down", () => {
  for (const bar of BARS.keys()) {
    if (bar > 0) {
      const at = landsAt(bar)

      expect(heightOf(bar, at)).toBeGreaterThan(heightOf(bar - 1, at))
    }
  }
})

test("the last bar moves without a jump when it throws and when it is hit", () => {
  const last = BARS.length - 1

  for (const at of [LAUNCH_AT, HITS_AT]) {
    const moved = heightOf(last, at + 1) - heightOf(last, at - 1)

    expect(Math.abs(moved)).toBeLessThan(0.1)
  }
})

test("no key falls through the podium", () => {
  for (let at = 0; at <= END; at += 100) {
    for (const { place } of keysAt(at)) {
      expect(place.y).toBeGreaterThan(0.1)
    }
  }
})
