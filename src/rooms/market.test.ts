import type { Room } from "./room"

import { expect, test } from "bun:test"

import { Group } from "three"

import { FIGURES, KEYS, makePose, poseKey } from "./keys"
import { createMarket } from "./market"

const TIME = 1.9

const trading = () => {
  const parts = new Map(
    ["desk", "ticker", "plant"].map((name) => [name, new Group()])
  )

  parts.get("desk")?.position.set(0.15, 0, -1.5)

  const room: Room = {
    fill: async () => {},
    group: new Group(),
    part: (name) => parts.get(name),
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  const market = createMarket(room)

  const keysAt = (at: number) => {
    market.pose({ at, call: 1, here: 1, still: false, way: 1 })

    return Array.from({ length: KEYS }, (_, i) => {
      const pose = makePose()

      poseKey(market.figure, i, TIME, false, pose)

      return pose
    })
  }

  return { keysAt, market, plant: parts.get("plant") }
}

test("the market ends as it began", () => {
  const { keysAt, market, plant } = trading()
  const rest = makePose()

  for (const at of [0, market.ms]) {
    for (const [i, { colour, place, size, turn }] of keysAt(at).entries()) {
      poseKey(FIGURES.chart, i, TIME, false, rest)
      expect(place.distanceTo(rest.place)).toBeCloseTo(0)
      expect(size.distanceTo(rest.size)).toBeCloseTo(0)
      expect(turn.angleTo(rest.turn)).toBeCloseTo(0)
      expect(colour.getHex()).toBe(rest.colour.getHex())
    }

    expect(plant?.position.y).toBeCloseTo(0)
    expect(market.lightAt(at).share).toBeCloseTo(0)
  }
})

test("no key leaves the room or goes through its floor", () => {
  const { keysAt, market } = trading()

  for (let at = 0; at <= market.ms; at += 100) {
    for (const { place } of keysAt(at)) {
      expect(Math.max(Math.abs(place.x), Math.abs(place.z))).toBeLessThan(1.8)
      expect(place.y).toBeGreaterThan(0.1)
    }
  }
})

test("a visitor who cuts it short gets the room back", () => {
  const { keysAt, market, plant } = trading()

  keysAt(market.stillAt)
  expect(plant?.position.y).toBeGreaterThan(0.1)
  market.pose({ at: undefined, call: 1, here: 1, still: false, way: 0 })
  expect(plant?.position.y).toBe(0)
})
