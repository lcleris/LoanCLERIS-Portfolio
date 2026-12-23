import { expect, test } from "bun:test"

import { KEYS, makePose, poseKey, FIGURES } from "./keys"

test("every figure is built with the same 96 keys, inside its room", () => {
  const pose = makePose()

  for (const [name, figure] of Object.entries(FIGURES)) {
    expect(figure.poses.length).toBe(KEYS)

    for (let i = 0; i < KEYS; i += 1) {
      poseKey(figure, i, 1.7, false, pose)

      expect([name, pose.place.toArray().every(Number.isFinite)]).toEqual([
        name,
        true,
      ])
      expect(Math.abs(pose.place.x)).toBeLessThan(2.1)
      expect(Math.abs(pose.place.z)).toBeLessThan(2.1)
      expect(pose.place.y).toBeGreaterThan(0)
    }
  }
})
