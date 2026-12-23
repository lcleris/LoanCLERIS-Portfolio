import type { Pose } from "./keys"

import { Color, Vector3 } from "three"

import { land, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

export const HEART = new Vector3(0.12, 1.37, 0.12)

export const STARTS_AT = 500
const SHRINKS_AT = 4600

// The atom is a point, and for a moment nothing moves.
export const HUSH_AT = 5600
export const BORN_AT = 6050
const BACK_AT = 10_000
const BACK_MS = 900

// Far over white: the lights of the room are down and blue, and this must look golden in them.
const HOT = new Color().setRGB(14, 8.8, 1.2)

const RING_COLOURS = [0xff_c2_3c, 0xff_6b_57, 0xf7_f2_f6, 0x8b_d9_f0].map(
  (colour) => new Color(colour).multiplyScalar(1.5)
)

// How hard everything shakes: more and more, not at all in the hush, and once at the birth.
export const shakeAt = (at: number) =>
  at < HUSH_AT
    ? seg(at, STARTS_AT, HUSH_AT) ** 2
    : seg(at, BORN_AT - 1, BORN_AT) * (1 - seg(at, BORN_AT, 7100)) ** 2 * 2.2

export const jitter = (at: number, seed: number) =>
  Math.sin(at / 19 + seed * 5) * Math.sin(at / 31 + seed * 11)

// The way of the 96 keys: the atom, a point, the rings of the star, and the atom again.
export const createReactorKeys = () => {
  const goal = new Vector3()
  const atom = makePose()
  let at = 0

  const gather = (pose: Pose) => {
    const swell = 1 + seg(at, STARTS_AT, SHRINKS_AT) * 0.12
    const shrink = 1 - seg(at, SHRINKS_AT, HUSH_AT) ** 2

    pose.place.sub(HEART).multiplyScalar(swell * shrink)
    pose.place.x += jitter(at, 1) * shakeAt(at) * 0.05
    pose.place.y += jitter(at, 2) * shakeAt(at) * 0.05
    pose.place.add(HEART)
    pose.size.multiplyScalar(Math.max(0.0001, 0.15 + shrink * 0.85))
    // The lights of the room go down, and the atom shines by itself.
    pose.colour
      .multiplyScalar(1 + seg(at, STARTS_AT, 2000) * 1.6)
      .lerp(HOT, seg(at, 2500, HUSH_AT) ** 2)
  }

  // Flat rings around the star, that lean to the visitor.
  const circle = (pose: Pose, i: number) => {
    const out = land(seg(at, BORN_AT, BORN_AT + 650 + noise(i, 51) * 350))
    const reach = (0.62 + (i % 4) * 0.18 + noise(i, 52) * 0.03) * out

    const turn =
      noise(i, 53) * Math.PI * 2 +
      ((at - BORN_AT) / 900) * (1.5 - (i % 4) * 0.2)

    const x = Math.cos(turn) * reach
    const z = Math.sin(turn) * reach
    const colour = RING_COLOURS[i % 4]

    // What is near the visitor is low, so that the rings are seen open.
    pose.place.set(x, (x * 0.73 + z * 0.68) * -0.42 + (x - z) * 0.09, z)
    pose.place.add(HEART)
    pose.size.setScalar((0.05 + noise(i, 54) * 0.07) * Math.min(1, out))

    if (colour) {
      pose.colour.copy(colour)
    }
  }

  const back = (pose: Pose, i: number, time: number) => {
    const leaves = BACK_AT + noise(i, 55) * 700
    const t = smooth(seg(at, leaves, leaves + BACK_MS))

    if (t > 0) {
      poseKey(FIGURES.atom, i, time, false, atom)
      pose.place.lerp(goal.copy(atom.place), t)
      pose.turn.slerp(atom.turn, t)
      pose.size.lerp(atom.size, t)
      pose.colour.lerp(atom.colour, t)
    }
  }

  return {
    figure: {
      live: (pose: Pose, i: number, time: number) => {
        const spin = seg(at, STARTS_AT, HUSH_AT) ** 3 * 24

        poseKey(FIGURES.atom, i, time + spin, false, pose)

        if (at < BORN_AT) {
          gather(pose)
        } else {
          circle(pose, i)
          back(pose, i, time)
        }
      },
      poses: Array.from({ length: KEYS }, () => makePose()),
    },
    set: (now: number) => {
      at = now
    },
  }
}
