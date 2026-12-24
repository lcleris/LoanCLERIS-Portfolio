import type { Pose } from "./keys"

import { Color, Quaternion, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const TAU = Math.PI * 2

const RED = new Color(0xff_3b_45)
const GREEN = new Color(0x2f_e0_86)

// It shines in the dim room.
const GLOW = GREEN.clone().multiplyScalar(2.4)

// Each key has its own height in the whirl, from 0 to 1.
const heightOf = (i: number) => ((i * 37) % KEYS) / (KEYS - 1)

const FALLS_AT = 1000
export const SWIRLS_AT = 3100

// The whirl turns green from the ground up, and goes in once it is all green.
export const HEALS_AT = 3900
const HEAL_MS = 700
const LEAVES_AT = 5000
const LEAVES_APART = 17
const LEAVE_MS = 850
export const EATEN_BY = LEAVES_AT + KEYS * LEAVES_APART + LEAVE_MS

export const PAYS_AT = EATEN_BY + 550
const PAYS_APART = 14
const PAY_MS = 700
export const PAID_BY = PAYS_AT + KEYS * PAYS_APART + PAY_MS

export const CALMS_AT = PAID_BY + 1300
export const CALM_BY = CALMS_AT + 900

// The middle of the chart, from its first bar to its last.
const CENTRE = 0.031
const MIDDLE = FIGURES.chart.at ?? new Vector3()

// The way of the 96 keys: the bars fall, whirl into the screens, and climb out again.
export const createMarketKeys = (screens: Vector3) => {
  const back = new Quaternion()
  const spot = new Vector3()
  let at = 0

  // The first bar and the last one change places, so that the chart goes down.
  const slump = (pose: Pose, i: number) => {
    const goes = FALLS_AT + noise(i, 121) * 450
    const t = seg(at, goes, goes + 800)

    pose.place.sub(MIDDLE).applyQuaternion(back.copy(pose.turn).invert())
    pose.place.x = mix(pose.place.x, 2 * CENTRE - pose.place.x, smooth(t))
    pose.place.y += 4 * t * (1 - t) * 0.3
    pose.place.z += Math.sin(t * Math.PI) * (noise(i, 122) - 0.5) * 0.5
    pose.place.applyQuaternion(pose.turn).add(MIDDLE)
    pose.colour.lerp(RED, seg(at, 250 + i * 6, 700 + i * 6))
  }

  const whirl = (pose: Pose, i: number) => {
    const lifts = SWIRLS_AT + noise(i, 123) * 600
    const up = smooth(seg(at, lifts, lifts + 900))
    const high = heightOf(i)
    const reach = 0.2 + high ** 1.4 * 0.7 + noise(i, 124) * 0.12

    // Three arms, that wind around the middle.
    const turn =
      ((i % 3) / 3 - high * 0.75 + noise(i, 125) * 0.09) * TAU +
      ((at - SWIRLS_AT) / 1000) * 4.4

    spot.set(
      MIDDLE.x + Math.cos(turn) * reach,
      0.35 + high * 1.6,
      MIDDLE.z + Math.sin(turn) * reach
    )
    pose.place.lerp(spot, up)
    pose.turn.multiply(
      back.setFromAxisAngle(spot.set(0.6, 0.64, 0.48), up * turn)
    )
    pose.size.multiplyScalar(1 - up * 0.25)

    const heals = HEALS_AT + high * HEAL_MS

    pose.colour.lerp(GLOW, smooth(seg(at, heals, heals + 350)))
  }

  const screenSpot = (i: number) =>
    spot
      .set((noise(i, 126) - 0.5) * 0.4, (noise(i, 127) - 0.5) * 0.7, 0)
      .add(screens)

  const enter = (pose: Pose, i: number) => {
    // The top of the whirl goes in first, and pulls the rest behind it.
    const leaves = LEAVES_AT + (1 - heightOf(i)) * KEYS * LEAVES_APART
    const t = seg(at, leaves, leaves + LEAVE_MS)

    pose.place.lerp(screenSpot(i), t ** 2)
    pose.size.multiplyScalar(Math.max(0.0001, 1 - t ** 3))
  }

  // The bars come out one after the other, from the ground up.
  const climb = (pose: Pose, i: number) => {
    const leaves = PAYS_AT + i * PAYS_APART
    const t = seg(at, leaves, leaves + PAY_MS)
    const grown = land(seg(at, PAID_BY - 250, PAID_BY + 350))
    const calm = smooth(seg(at, CALMS_AT, CALM_BY))
    const tall = 1 + 0.22 * grown * (1 - calm)

    pose.place.y = MIDDLE.y + (pose.place.y - MIDDLE.y) * tall
    pose.size.y *= tall
    pose.place.lerp(screenSpot(i), 1 - smooth(t))
    pose.place.y += Math.sin(t * Math.PI) * 0.45
    pose.size.multiplyScalar(Math.max(0.0001, smooth(seg(t, 0, 0.5))))
    pose.colour.lerp(GREEN, 1 - calm)
  }

  return {
    figure: {
      live: (pose: Pose, i: number, time: number) => {
        poseKey(FIGURES.chart, i, time, false, pose)

        if (at >= EATEN_BY) {
          climb(pose, i)

          return
        }

        slump(pose, i)

        if (at >= SWIRLS_AT) {
          whirl(pose, i)
          enter(pose, i)
        }
      },
      poses: Array.from({ length: KEYS }, () => makePose()),
    },
    set: (now: number) => {
      at = now
    },
  }
}
