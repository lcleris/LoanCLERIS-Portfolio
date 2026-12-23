import type { Room } from "./room"

import { expect, test } from "bun:test"

import { Group, Vector3 } from "three"

import { createRush, RUSH_MS, RUSH_STILL_AT } from "./rush"

const HOOK = new Vector3(1.45, 1.72, -1.86)

const kitchen = () => {
  const parts = new Map(
    ["camera", "hat", "pot"].map((name) => [name, new Group()])
  )

  const room: Room = {
    fill: async () => {},
    group: new Group(),
    part: (name) => parts.get(name),
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  parts.get("hat")?.position.copy(HOOK)
  parts.get("camera")?.rotateY(-0.7)

  const rush = createRush(room)

  const shown = () => {
    const [group] = room.group.children

    return group?.children.filter(({ visible }) => visible).length
  }

  return { hat: parts.get("hat"), rush, shown, tv: parts.get("camera") }
}

test("the kitchen ends the rush as it began", () => {
  const { hat, rush, shown, tv } = kitchen()

  rush.pose(1)

  const atRest = shown()

  rush.pose(1, RUSH_STILL_AT)
  expect(shown()).toBeGreaterThan(atRest ?? 0)
  expect(hat?.position.distanceTo(HOOK)).toBeGreaterThan(1)

  rush.pose(1, RUSH_MS)
  expect(shown()).toBe(atRest)
  expect(hat?.position.distanceTo(HOOK)).toBeCloseTo(0)
  expect(tv?.rotation.y).toBeCloseTo(-0.7)
})
