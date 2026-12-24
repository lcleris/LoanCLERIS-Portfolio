import type { Pose } from "./keys"

import { Color, Quaternion, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"
import { createBill, EATEN_BY } from "./market-bill"

const RED = new Color(0xff_3b_45)
const GREEN = new Color(0x2f_e0_86)

const FALLS_AT = 1000

// The keys lay the paper of the bill first, and then what is printed on it.
export const FOLDS_AT = 2900
const FOLDS_APART = 8
const FOLD_MS = 750

export const PAYS_AT = EATEN_BY + 550
const PAYS_APART = 14
const PAY_MS = 700
export const PAID_BY = PAYS_AT + KEYS * PAYS_APART + PAY_MS

export const CALMS_AT = PAID_BY + 1300
export const CALM_BY = CALMS_AT + 900

// The middle of the chart, from its first bar to its last.
const CENTRE = 0.031
const MIDDLE = FIGURES.chart.at ?? new Vector3()

// The way of the 96 keys: the bars fall, become a dollar bill that goes into the
// screens, and climb out again.
export const createMarketKeys = (screens: Vector3) => {
  const back = new Quaternion()
  const bill = makePose()
  const poseBill = createBill(screens)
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

  const fold = (pose: Pose, i: number) => {
    const leaves = FOLDS_AT + i * FOLDS_APART
    const t = smooth(seg(at, leaves, leaves + FOLD_MS))

    if (t > 0) {
      poseBill(bill, i, at)
      pose.place.lerp(bill.place, t)
      pose.place.y += Math.sin(t * Math.PI) * 0.3
      pose.turn.slerp(bill.turn, t)
      pose.size.lerp(bill.size, t)
      pose.colour.lerp(bill.colour, t)
    }
  }

  const screenSpot = (i: number) =>
    spot
      .set((noise(i, 126) - 0.5) * 0.4, (noise(i, 127) - 0.5) * 0.7, 0)
      .add(screens)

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
        fold(pose, i)
      },
      poses: Array.from({ length: KEYS }, () => makePose()),
    },
    set: (now: number) => {
      at = now
    },
  }
}
