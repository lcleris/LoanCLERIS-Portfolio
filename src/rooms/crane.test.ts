import type { Room } from "./room"

import { expect, test } from "bun:test"

import { BoxGeometry, Group } from "three"

import { createCrane } from "./crane"
import { createHook, lengthOf } from "./crane-hook"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const site = () => {
  const arm = new Group()

  arm.position.set(1.42, 3.64, -1.42)
  arm.rotation.y = (-130 * Math.PI) / 180
  arm.add(createHook(new BoxGeometry()))

  const room: Room = {
    fill: async () => {},
    group: new Group(),
    part: () => arm,
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  room.group.add(arm)

  const crane = createCrane(room)

  const keysAt = (at: number) => {
    crane.pose({ at, call: 1, here: 1, still: false, way: 1 })

    return Array.from({ length: KEYS }, (_, i) => {
      const pose = makePose()

      poseKey(crane.figure, i, 0, false, pose)

      return pose
    })
  }

  return { arm, crane, keysAt }
}

const tower = () =>
  Array.from({ length: KEYS }, (_, i) => {
    const pose = makePose()

    poseKey(FIGURES.building, i, 0, false, pose)

    return pose
  })

test("the tower stands again when the crane is done", () => {
  const { crane, keysAt } = site()

  for (const at of [0, crane.ms]) {
    for (const [i, { place }] of keysAt(at).entries()) {
      expect(place.distanceTo(tower()[i]?.place ?? place)).toBeCloseTo(0)
    }
  }
})

test("every key has its own place in the house", () => {
  const { crane, keysAt } = site()

  const places = keysAt(crane.stillAt).map(({ place }) =>
    place
      .toArray()
      .map((x) => x.toFixed(2))
      .join(" ")
  )

  expect(new Set(places).size).toBe(KEYS)
})

test("no key goes through the podium", () => {
  const { crane, keysAt } = site()

  for (let at = 0; at <= crane.ms; at += 100) {
    for (const { place } of keysAt(at)) {
      expect(place.y).toBeGreaterThan(0.15)
    }
  }
})

test("a visitor who asked for less motion gets the crane back as it was", () => {
  const { arm, crane, keysAt } = site()
  const [hook] = arm.children
  const length = hook && lengthOf(hook)

  keysAt(crane.stillAt)
  crane.pose({ at: undefined, call: 1, here: 1, still: true, way: 0 })
  expect(hook && lengthOf(hook)).toBe(length)
})
