import type { Room } from "./room"

import { expect, test } from "bun:test"

import { Group, InstancedMesh, Matrix4, Vector3 } from "three"

import { createHeart } from "./heart"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const TIME = 2.3

const home = () => {
  const walker = new Group()

  const room: Room = {
    fill: async () => {},
    group: new Group(),
    part: (name) => (name === "walker" ? walker : undefined),
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  const heart = createHeart(room)

  const keysAt = (at: number) => {
    heart.pose({ at, call: 1, here: 1, still: false, way: 1 })

    return Array.from({ length: KEYS }, (_, i) => {
      const pose = makePose()

      poseKey(heart.figure, i, TIME, false, pose)

      return pose
    })
  }

  return { heart, keysAt, room, walker }
}

test("the heart and the room end as they began", () => {
  const { heart, keysAt, walker } = home()
  const rest = makePose()

  for (const at of [0, heart.ms]) {
    for (const [i, { place, size }] of keysAt(at).entries()) {
      poseKey(FIGURES.heart, i, TIME, false, rest)
      expect(place.distanceTo(rest.place)).toBeCloseTo(0)
      expect(size.distanceTo(rest.size)).toBeCloseTo(0)
    }

    expect(walker.position.y).toBeCloseTo(0)
    expect(walker.rotation.y).toBeCloseTo(0)
  }
})

test("each key gives its place to a small heart that stays in the room", () => {
  const { heart, keysAt, room } = home()
  const [hearts] = room.group.children
  const matrix = new Matrix4()
  const place = new Vector3()

  for (let at = heart.stillAt - 1500; at <= heart.stillAt + 1500; at += 250) {
    for (const [i, { size }] of keysAt(at).entries()) {
      expect(size.x).toBeLessThan(0.001)

      if (hearts instanceof InstancedMesh) {
        hearts.getMatrixAt(i, matrix)
      }

      place.setFromMatrixPosition(matrix)
      expect(Math.max(Math.abs(place.x), Math.abs(place.z))).toBeLessThan(1.8)
      expect(place.y).toBeGreaterThan(0.5)
    }
  }
})
