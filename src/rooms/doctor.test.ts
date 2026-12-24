import type { Room } from "./room"

import { expect, test } from "bun:test"

import { Group } from "three"

import { createDoctor } from "./doctor"
import { FED_BY } from "./doctor-keys"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const TIME = 2.3

// The first computer is at the top of its first hop.
const GLAD_AT = FED_BY + 10

const office = () => {
  const computer = new Group()

  computer.position.set(-0.98, 0, 1.18)

  const room: Room = {
    fill: async () => {},
    group: new Group(),
    part: (name) => (name === "computer0" ? computer : undefined),
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  const doctor = createDoctor(room)

  const keysAt = (at: number) => {
    doctor.pose({ at, call: 1, here: 1, still: false, way: 1 })

    return Array.from({ length: KEYS }, (_, i) => {
      const pose = makePose()

      poseKey(doctor.figure, i, TIME, false, pose)

      return pose
    })
  }

  return { computer, doctor, keysAt }
}

test("the network and the computer end as they began", () => {
  const { computer, doctor, keysAt } = office()
  const rest = makePose()

  for (const at of [0, doctor.ms]) {
    for (const [i, { place, size }] of keysAt(at).entries()) {
      poseKey(FIGURES.network, i, TIME, false, rest)
      expect(place.distanceTo(rest.place)).toBeCloseTo(0)
      expect(size.distanceTo(rest.size)).toBeCloseTo(0)
    }

    expect(computer.position.x).toBeCloseTo(-0.98)
    expect(computer.position.y).toBeCloseTo(0)
    expect(computer.rotation.z).toBeCloseTo(0)
  }
})

test("a scene cut in the middle gives the computer back", () => {
  const { computer, doctor, keysAt } = office()

  keysAt(GLAD_AT)
  expect(computer.position.y).toBeGreaterThan(0.1)
  doctor.pose({ at: undefined, call: 1, here: 1, still: false, way: 0 })
  expect(computer.position.y).toBe(0)
  expect(computer.children.some(({ visible }) => visible)).toBe(false)
})

test("no key leaves the room or goes through the floor", () => {
  const { doctor, keysAt } = office()

  for (let at = 0; at <= doctor.ms; at += 100) {
    for (const { place, size } of keysAt(at)) {
      expect(Math.max(Math.abs(place.x), Math.abs(place.z))).toBeLessThan(1.95)
      expect(place.y - size.y / 2).toBeGreaterThan(-0.001)
    }
  }
})
