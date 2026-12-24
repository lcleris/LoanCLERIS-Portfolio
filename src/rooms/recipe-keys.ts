import type { Pose } from "./keys"

import { Color, Euler, Quaternion, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

export const POURS_AT = 450
const POURS_APART = 17
const POUR_MS = 800
export const POURED_BY = POURS_AT + KEYS * POURS_APART + POUR_MS

export const SERVES_AT = 8000
const SERVES_APART = 9
const SERVE_MS = 900
export const SERVED_BY = SERVES_AT + KEYS * SERVES_APART + SERVE_MS

export const CLEARS_AT = SERVED_BY + 1900
const CLEARS_APART = 6
const CLEAR_MS = 900
export const CLEARED_BY = CLEARS_AT + KEYS * CLEARS_APART + CLEAR_MS

const COLUMNS = 12
const CELL = 0.158
export const PAGE_AT = new Vector3(0.1, 1.22, 0.4)
const PAGE_TURN = Math.PI / 4

// The page that comes out of the oven, one letter for each of the 96 keys: a crust, the bar of a
// browser, a picture with its text, and three cards.
const PAGE = [
  "crygwwwwwwwc",
  "cddddddddddc",
  "cdppppdkkkdc",
  "cdppppdkkddc",
  "cdppppddddrc",
  "cddddddddddc",
  "csssdmmmdyyc",
  "cccccccccccc",
].join("")

const PAINTS = new Map(
  Object.entries({
    c: 0xd9_8a_3d,
    d: 0xff_ea_c2,
    g: 0x4f_c0_8d,
    k: 0x4a_2f_4f,
    m: 0x62_d8_c6,
    p: 0xf2_56_8c,
    r: 0xff_6b_57,
    s: 0x4d_b3_f0,
    w: 0xff_ff_ff,
    y: 0xff_c2_3c,
  }).map(([letter, colour]) => [letter, new Color(colour)])
)

const FLAT = "cd"
const HOT = new Color(0xff_a0_40)
const UP = new Vector3(0, 1, 0)

// The 96 keys of the hat are poured into the bowl, and come out of the laptop as a page.
export const createRecipeKeys = (bowl: Vector3, oven: Vector3) => {
  const facing = new Quaternion()
  const spin = new Quaternion()
  const tumble = new Euler()
  const spot = new Vector3()
  const size = new Vector3()
  const heat = new Color()
  let at = 0

  const tumbles = (pose: Pose, i: number, share: number) => {
    tumble.set(
      share * 5 * (noise(i, 151) - 0.3),
      share * 4 * (noise(i, 152) - 0.5),
      share * 5 * (noise(i, 153) - 0.5)
    )
    pose.turn.multiply(spin.setFromEuler(tumble))
  }

  const pour = (pose: Pose, i: number) => {
    // The top of the hat goes first.
    const leaves = POURS_AT + (KEYS - 1 - i) * POURS_APART
    const t = seg(at, leaves, leaves + POUR_MS)

    pose.place.lerp(bowl, smooth(t))
    pose.place.y += 4 * t * (1 - t) * (0.55 + noise(i, 154) * 0.25)
    tumbles(pose, i, t)
    pose.size.multiplyScalar(
      Math.max(0.0001, mix(1, 0.4, t) * (1 - seg(t, 0.93, 1)))
    )
  }

  const serve = (pose: Pose, i: number) => {
    const column = i % COLUMNS
    const row = Math.floor(i / COLUMNS)
    const letter = PAGE[i] ?? "d"
    const leaves = SERVES_AT + i * SERVES_APART
    const t = seg(at, leaves, leaves + SERVE_MS)
    const goes = CLEARS_AT + (KEYS - 1 - i) * CLEARS_APART
    const back = smooth(seg(at, goes, goes + CLEAR_MS))

    // The parts of the page rise from its dough one after the other.
    const risen = FLAT.includes(letter)
      ? 0
      : land(seg(at, SERVED_BY - 500 + column * 40, SERVED_BY + column * 40))

    facing.setFromAxisAngle(
      UP,
      PAGE_TURN + Math.sin((at - SERVES_AT) / 900) * 0.12
    )
    spot
      .set(
        (column - (COLUMNS - 1) / 2) * CELL,
        (3.5 - row) * CELL + Math.sin(at / 620) * 0.02,
        risen * 0.05
      )
      .applyQuaternion(facing)
      .add(PAGE_AT)
    spot.lerpVectors(oven, spot, smooth(t))
    spot.y += 4 * t * (1 - t) * 0.35

    pose.place.lerpVectors(spot, pose.place, back)
    pose.place.y += 4 * back * (1 - back) * 0.3
    pose.turn.slerp(facing, 1 - back)
    tumbles(pose, i, Math.sin(t * Math.PI) + Math.sin(back * Math.PI) * 0.5)
    size
      .set(CELL, CELL, 0.1 + risen * 0.05)
      .multiplyScalar(Math.max(0.0001, land(seg(t, 0, 0.8))))
    pose.size.lerpVectors(size, pose.size, back)

    const paint = PAINTS.get(letter)

    if (paint) {
      heat.copy(HOT).lerp(paint, smooth(seg(t, 0.4, 1)))
      pose.colour.lerpColors(heat, pose.colour, back)
    }
  }

  return {
    figure: {
      live: (pose: Pose, i: number, time: number) => {
        poseKey(FIGURES.chefHat, i, time, false, pose)

        if (at >= SERVES_AT) {
          serve(pose, i)
        } else {
          pour(pose, i)
        }
      },
      poses: Array.from({ length: KEYS }, () => makePose()),
    },
    set: (now: number) => {
      at = now
    },
  }
}
