import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"
import type { Texture } from "three"

import { Color, Group, Vector3 } from "three"

import { softDot } from "./blob"
import { land, mix, seg, smooth } from "./journey"
import { cornersOf } from "./overlay"
import {
  CLEARED_BY,
  CLEARS_AT,
  createRecipeKeys,
  PAGE_AT,
  POURED_BY,
  POURS_AT,
  SERVED_BY,
  SERVES_AT,
} from "./recipe-keys"
import { createDough, createOven, createPuffs } from "./recipe-props"
import { mixShots } from "./stops"

const REST: Shot = [-0.12, 1.15, -0.1, 6, 48, 25]
const BENCH: Shot = [-0.6, 1.05, -0.6, 4.3, 47, 25]
const DESK: Shot = [0.2, 1.1, -0.9, 4.1, 44, 23]
const TABLE: Shot = [0, 1.2, 0, 5.2, 45, 22]

const WHISKS_AT = 1900
const JUMPS_AT = 4500
const JUMP_MS = 1100
const IN_AT = JUMPS_AT + JUMP_MS
const DINGS_AT = SERVES_AT - 150

// The room takes the light of the oven.
const WARM = new Color(0.86, 0.6, 0.5)

// models/rooms.py, school(): inside the bowl, and the middle of the screen of the laptop.
const BOWL = new Vector3(-1.48, 1.06, -1.47)
const OVEN = new Vector3(0.8, 0.98, -1.6)

const TAU = Math.PI * 2
const LEAP = 0.75

const between = (at: number, from: number, to: number, ms = 400) =>
  smooth(seg(at, from, from + ms)) * (1 - smooth(seg(at, to, to + ms)))

// The dough grows in the bowl, crouches, and jumps into the oven.
const createDoughJump = (room: Room) => {
  const dough = createDough(room.group)

  return (at: number, way: number) => {
    const grown = land(seg(at, POURS_AT + 700, JUMPS_AT - 400))
    const crouch = Math.sin(seg(at, JUMPS_AT - 350, JUMPS_AT) * Math.PI)
    const t = seg(at, JUMPS_AT, IN_AT)
    const round = seg(t, 0, 0.25)
    // Long when it goes fast, and flat when it is beaten.
    const long = Math.abs(1 - 2 * t) * round * 0.3
    const beaten = Math.sin(at / 90) * between(at, WHISKS_AT, 4000) * 0.05
    const size = grown * (1 - seg(t, 0.86, 1)) * way * 0.23

    dough.visible = size > 0.001
    dough.position.lerpVectors(BOWL, OVEN, t)
    dough.position.y += 4 * t * (1 - t) * LEAP - crouch * 0.03
    dough.rotation.z = -t * TAU
    dough.scale.set(
      Math.max(0.0001, size * (1.02 + beaten + crouch * 0.12)),
      Math.max(
        0.0001,
        size * (mix(0.7, 1, round) + long - beaten - crouch * 0.25)
      ),
      Math.max(0.0001, size * (1.02 - beaten + crouch * 0.12))
    )
  }
}

// A press on the bowl pours the hat into it. The dough bakes in the laptop, and a page comes out.
export const createRecipe = (room: Room, dot: Texture = softDot()) => {
  const bowl = room.part("bowl") ?? new Group()
  const whisk = room.part("whisk") ?? new Group()
  const laptop = room.part("laptop") ?? new Group()
  const bowlY = bowl.position.y
  const whiskY = whisk.position.y
  const laptopY = laptop.position.y
  const keys = createRecipeKeys(BOWL, OVEN)
  const poseDough = createDoughJump(room)
  const poseOven = createOven(laptop, dot)
  const flour = createPuffs(room.group, 7, 161)
  const steam = createPuffs(room.group, 9, 162)
  let last = 0

  const poseTools = (at: number, way: number, call: number) => {
    const beats = between(at, WHISKS_AT, 3900, 500) * way
    const stirred = smooth(seg(at, WHISKS_AT, 4300)) * TAU * 6
    const nudge = Math.sin(call * TAU * 2) * (1 - call) * 0.5
    const leap = Math.sin(seg(at, JUMPS_AT - 100, JUMPS_AT + 700) * Math.PI)
    const ding = seg(at, DINGS_AT, DINGS_AT + 900)
    const bakes = between(at, IN_AT, DINGS_AT - 200) * way

    whisk.rotation.y = stirred * way + nudge
    whisk.position.y = whiskY + (beats * 0.05 + leap * 0.3) * way
    bowl.position.y = bowlY + Math.abs(Math.sin(at / 95)) * beats * 0.025
    bowl.rotation.set(
      Math.sin(at / 120) * beats * 0.07,
      0,
      Math.cos(at / 120) * beats * 0.07
    )
    laptop.position.y =
      laptopY + Math.abs(Math.sin(ding * Math.PI * 2)) * (1 - ding) * 0.16 * way
    laptop.rotation.z = Math.sin(ding * TAU * 2) * (1 - ding) * 0.08 * way
    laptop.scale.setScalar(1 + (0.05 + Math.sin(at / 260) * 0.03) * bakes)
  }

  return {
    figure: keys.figure,
    lightAt: (at) => ({
      colour: WARM,
      share: between(at, IN_AT - 300, DINGS_AT, 600) * 0.8,
    }),
    ms: CLEARED_BY + 200,
    outroAt: CLEARS_AT + 300,
    pose: ({ at, call, way }) => {
      last = at ?? last
      keys.set(last)

      const now = way > 0 ? last : 0

      poseTools(now, way, call)
      poseDough(now, way)
      poseOven(
        now,
        between(now, IN_AT - 150, SERVED_BY - 300, 300) * way,
        smooth(seg(now, IN_AT + 100, DINGS_AT))
      )
      flour(now, {
        from: BOWL,
        share: between(now, POURS_AT + 700, POURED_BY + 700, 500) * way,
        size: 1.1,
        spread: 0.22,
      })
      steam(now, {
        from: new Vector3(PAGE_AT.x, PAGE_AT.y + 0.6, PAGE_AT.z),
        share: between(now, SERVED_BY - 300, CLEARS_AT, 500) * way,
        size: 1,
        spread: 0.75,
      })
    },
    shotAt: (at) =>
      mixShots(
        mixShots(
          mixShots(REST, BENCH, smooth(seg(at, 0, 1200))),
          DESK,
          smooth(seg(at, JUMPS_AT - 100, IN_AT + 200))
        ),
        TABLE,
        smooth(seg(at, SERVES_AT, SERVED_BY - 200))
      ),
    // The page is out, still hot: what a visitor with less motion sees.
    stillAt: SERVED_BY + 700,
    target: () => [...cornersOf(bowl), ...cornersOf(whisk)],
  } satisfies CutScene
}
