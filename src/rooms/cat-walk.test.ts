import { expect, test } from "bun:test"

import { footOf } from "./cat-body"
import { createPath, STRIDE } from "./cat-walk"

const stepAt = createPath({
  from: [0, 1, 0],
  moves: [
    { at: 500, kind: "leap", ms: 500, to: [0, 0, 1], yaw: 0 },
    { at: 1400, kind: "walk", ms: 2000, to: [0, 0, 3], yaw: 0 },
    { at: 3600, kind: "turn", ms: 500, to: [0, 0, 3], yaw: 2 },
  ],
  yaw: 0,
})

test("a paw on the floor stays where it is while the cat walks on", () => {
  let held = 0

  for (let at = 1900; at < 2900; at += 16) {
    const before = stepAt(at)
    const after = stepAt(at + 16)
    const from = footOf(before, 0)
    const to = footOf(after, 0)

    if (from.up === 0 && to.up === 0) {
      const slip = after.place.z + to.ahead - before.place.z - from.ahead

      expect(Math.abs(slip)).toBeLessThan(0.002)
      held += 1
    }
  }

  expect(held).toBeGreaterThan(20)
})

test("the cat goes from one move to the next without a jump", () => {
  for (let at = 0; at < 4500; at += 16) {
    const before = stepAt(at)
    const after = stepAt(at + 16)

    expect(before.place.distanceTo(after.place)).toBeLessThan(0.12)
    expect(Math.abs(after.yaw - before.yaw)).toBeLessThan(0.15)
  }

  expect(stepAt(5000).place.toArray()).toEqual([0, 0, 3])
  expect(stepAt(5000).yaw).toBeCloseTo(2)
  expect(stepAt(3500).steps).toBeCloseTo(2 / STRIDE, 1)
})
