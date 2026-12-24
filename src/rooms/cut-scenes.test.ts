import type { CutScene } from "./cut-scene"
import type { Room } from "./room"

import { describe, expect, test } from "bun:test"

import { Group, Texture } from "three"

import { createDeploy } from "./deploy"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"
import { createRecipe } from "./recipe"

const TIME = 1.9

// Where the things that move stand, as the models place them.
const SCENES = [
  {
    create: createRecipe,
    figure: FIGURES.chefHat,
    name: "the recipe",
    things: [
      ["bowl", -0.36, 0.91, -0.05],
      ["whisk", -0.36, 0.91, -0.05],
      ["laptop", -0.18, 0.77, 0],
    ],
  },
  {
    create: createDeploy,
    figure: FIGURES.layers,
    name: "the ship",
    things: [
      ["ship", -1.01, 0.92, 0.02],
      ["crab", 0.05, 0.92, 0.16],
      ["palm", 1.21, 0.92, 0.1],
      ["cargo", -1.01, 1.14, 0.02],
      ["toolbox", -1.5, 0, 1.3],
    ],
  },
] as const

const furnish = ({ create, things }: (typeof SCENES)[number]) => {
  const group = new Group()

  const parts = new Map<string, Group>(
    things.map(([name, x, y, z]) => {
      const part = new Group()

      part.position.set(x, y, z)
      group.add(part)

      return [name, part] as const
    })
  )

  const room: Room = {
    fill: async () => {},
    group,
    part: (name) => parts.get(name),
    release: () => {},
    stand: () => {},
    tint: () => {},
  }

  const scene: CutScene = create(room, new Texture())

  const keysAt = (at: number) => {
    scene.pose({ at, call: 1, here: 1, still: false, way: 1 })

    return Array.from({ length: KEYS }, (_, i) => {
      const pose = makePose()

      if (scene.figure) {
        poseKey(scene.figure, i, TIME, false, pose)
      }

      return pose
    })
  }

  const spots = () =>
    [...parts.values()].map(({ position, rotation, scale }) =>
      [...position.toArray(), rotation.x, rotation.z, ...scale.toArray()].map(
        (value) => Math.round(value * 1000) + 0
      )
    )

  return { keysAt, scene, spots }
}

describe.each([...SCENES])("$name", (one) => {
  test("the room ends as it began", () => {
    const { keysAt, scene, spots } = furnish(one)
    const before = spots()
    const rest = makePose()

    for (const at of [0, scene.ms]) {
      for (const [i, { colour, place, size, turn }] of keysAt(at).entries()) {
        poseKey(one.figure, i, TIME, false, rest)
        expect(place.distanceTo(rest.place)).toBeCloseTo(0)
        expect(size.distanceTo(rest.size)).toBeCloseTo(0)
        expect(turn.angleTo(rest.turn)).toBeCloseTo(0)
        expect(colour.getHex()).toBe(rest.colour.getHex())
      }

      expect(spots()).toEqual(before)
    }
  })

  test("no key leaves the room or goes through its floor", () => {
    const { keysAt, scene } = furnish(one)

    for (let at = 0; at <= scene.ms; at += 100) {
      for (const { place } of keysAt(at)) {
        expect(Math.max(Math.abs(place.x), Math.abs(place.z))).toBeLessThan(
          1.95
        )
        expect(place.y).toBeGreaterThan(0.1)
      }
    }
  })

  test("a visitor who cuts it short gets the room back", () => {
    const { keysAt, scene, spots } = furnish(one)
    const before = spots()

    keysAt(3000)
    expect(spots()).not.toEqual(before)
    scene.pose({ at: undefined, call: 1, here: 1, still: false, way: 0 })
    expect(spots()).toEqual(before)
  })
})
