import { expect, test } from "bun:test"

import { FIGURES, KEYS, makePose, poseKey } from "./keys"
import {
  BORN_AT,
  createReactorKeys,
  HEART,
  HUSH_AT,
  shakeAt,
} from "./reactor-keys"

const TIME = 3.7

const distances = (at: number, from: "atom" | "heart") => {
  const keys = createReactorKeys()
  const pose = makePose()
  const atom = makePose()

  keys.set(at)

  return Array.from({ length: KEYS }, (_, i) => {
    poseKey(keys.figure, i, TIME, false, pose)
    poseKey(FIGURES.atom, i, TIME, false, atom)

    return pose.place.distanceTo(from === "heart" ? HEART : atom.place)
  })
}

test("the atom is the same before and after the star", () => {
  expect(Math.max(...distances(0, "atom"))).toBeCloseTo(0)
  expect(Math.max(...distances(13_000, "atom"))).toBeCloseTo(0)
})

test("every key falls into the point the star is born from", () => {
  expect(Math.max(...distances(HUSH_AT, "heart"))).toBeCloseTo(0)
  expect(Math.max(...distances(BORN_AT, "heart"))).toBeCloseTo(0)
})

test("no key of the rings goes through the star or the console", () => {
  const rings = distances(8400, "heart")

  expect(Math.min(...rings)).toBeGreaterThan(0.45)
  expect(Math.max(...rings)).toBeLessThan(1.4)
})

test("nothing shakes in the hush, nor at the two ends", () => {
  for (const at of [0, HUSH_AT, BORN_AT - 100, 13_000]) {
    expect(shakeAt(at)).toBe(0)
  }
})
