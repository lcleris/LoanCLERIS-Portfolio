import type { Pose } from "./keys"

import { CatmullRomCurve3, Color, Quaternion, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const RED = new Color(0xff_3b_45)
const GREEN = new Color(0x1f_d6_7c)
const PALE = new Color(0x7d_f7_b2)

const LEAVES_AT = 1900
const LEAVES_APART = 7
const FLY_MS = 900
const STANDS_BY = LEAVES_AT + KEYS * LEAVES_APART + FLY_MS

const DIVES_AT = STANDS_BY + 700
const DIVE_MS = 1000
export const EATEN_BY = DIVES_AT + DIVE_MS

// The fix runs down the four cables, one green dot after the other.
export const FEEDS_AT = EATEN_BY + 250
const LINES = 4
const DOTS_EACH = KEYS / LINES
const DOTS_APART = 130
const RUN_MS = 750
const LINES_APART = 180

export const FED_BY =
  FEEDS_AT + (LINES - 1) * LINES_APART + (DOTS_EACH - 1) * DOTS_APART + RUN_MS

export const RISES_AT = FED_BY + 1300
const RISE_APART = 7
const RISE_MS = 800
export const RISEN_BY = RISES_AT + KEYS * RISE_APART + RISE_MS

const ROUTER = new Vector3(0.12, 0.235, 0.15)
const HOVER = 1.08
const CELL = 0.115
const DOT = 0.085

const UP = new Vector3(0, 1, 0)

const ARMS = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const

const TRIO = [-1, 0, 1]

// Five blocks of 3 by 3, two keys deep.
const PLUS = ARMS.flatMap(([a, b]) =>
  TRIO.flatMap((x) =>
    TRIO.flatMap((y) =>
      [-0.5, 0.5].map((z) =>
        new Vector3(a * 3 + x, b * 3 + y, z).multiplyScalar(CELL)
      )
    )
  )
)

// The few keys with no place in the plus hide in the middle of it.
const HIDDEN = new Vector3()

// The cables of models/rooms.py, server_room(), from the router to each computer.
const CABLES = (
  [
    [-0.3, 0.62, -0.98, 1.18],
    [0.42, 0.62, 1.38, 1.1],
    [-0.36, -0.02, -1.28, -0.42],
    [0.6, -0.05, 1.5, -0.42],
  ] as const
).map(
  ([fromX, fromZ, x, z]) =>
    new CatmullRomCurve3(
      [
        new Vector3(fromX, 0.09, fromZ),
        new Vector3(mix(fromX, x, 0.15), 0.035, mix(fromZ, z, 0.15)),
        new Vector3((x + fromX) / 2 + 0.12, 0.035, (z + fromZ) / 2 + 0.1),
        new Vector3(x, 0.035, z),
      ],
      false,
      "catmullrom",
      0.5
    )
)

// How much of the fix a computer has received.
export const healedAt = (at: number, line: number) => {
  const first = FEEDS_AT + line * LINES_APART + RUN_MS

  return seg(at, first, first + (DOTS_EACH - 1) * DOTS_APART)
}

// The 96 keys leave the network, build a plus, and run down the cables as the fix.
export const createDoctorKeys = () => {
  const facing = new Quaternion()
  const spot = new Vector3()
  let at = 0

  const join = (pose: Pose, i: number) => {
    const leaves = LEAVES_AT + i * LEAVES_APART
    const t = seg(at, leaves, leaves + FLY_MS)
    const share = smooth(t)
    const cell = PLUS[i]
    const dive = seg(at, DIVES_AT, EATEN_BY)

    // It turns once while it is built, and once more on its way down.
    const turn = smooth(seg(at, LEAVES_AT, DIVES_AT)) + dive ** 2

    facing.setFromAxisAngle(UP, Math.PI / 4 + turn * Math.PI)
    spot
      .copy(cell ?? HIDDEN)
      .applyQuaternion(facing)
      .add(ROUTER)
    // A small jump before it goes down.
    spot.y +=
      HOVER -
      ROUTER.y +
      Math.sin(seg(dive, 0, 0.35) * Math.PI) * 0.14 -
      seg(dive, 0.25, 1) ** 2 * 1.5

    pose.place.lerp(spot, share)
    pose.place.y += 4 * t * (1 - t) * (0.2 + noise(i, 141) * 0.35)
    pose.turn.slerp(facing, share)
    pose.size.lerp(spot.setScalar(cell ? CELL * 0.97 : 0.04), share)
    pose.colour.lerp(
      Math.floor(i / 2) % 2 === 0 ? GREEN : PALE,
      smooth(seg(t, 0.35, 0.65))
    )

    // The router swallows what goes through its top.
    if (dive > 0) {
      pose.size.multiplyScalar(
        Math.max(0.0001, seg(pose.place.y, ROUTER.y - 0.06, ROUTER.y + 0.05))
      )
      pose.place.y = Math.max(pose.place.y, ROUTER.y - 0.1)
    }
  }

  const feed = (pose: Pose, i: number) => {
    const line = i % LINES

    const leaves =
      FEEDS_AT + line * LINES_APART + Math.floor(i / LINES) * DOTS_APART

    const t = seg(at, leaves, leaves + RUN_MS)

    CABLES[line]?.getPoint(t, pose.place)
    pose.place.y += 0.03
    pose.turn.identity()
    pose.colour.copy(PALE)
    pose.size.setScalar(
      DOT * Math.max(0.0001, seg(t, 0, 0.12) * (1 - seg(t, 0.88, 1)))
    )
  }

  const rise = (pose: Pose, i: number) => {
    const leaves = RISES_AT + i * RISE_APART
    const t = seg(at, leaves, leaves + RISE_MS)

    pose.place.lerpVectors(ROUTER, spot.copy(pose.place), land(t))
    pose.size.multiplyScalar(Math.max(0.0001, smooth(seg(t, 0, 0.5))))
    pose.colour.lerp(GREEN, 1 - smooth(seg(t, 0.35, 0.65)))
  }

  const live = (pose: Pose, i: number, time: number) => {
    // The network waits for a key that flies, or a packet would jump from one end of its line
    // to the other.
    const waits =
      at < RISES_AT ? Math.max(0, at - LEAVES_AT - i * LEAVES_APART) : 0

    poseKey(FIGURES.network, i, time - waits / 1000, false, pose)

    if (at >= RISES_AT) {
      rise(pose, i)
    } else if (at >= EATEN_BY) {
      feed(pose, i)
    } else {
      pose.colour.lerp(RED, seg(at, 300 + i * 6, 900 + i * 6))
      join(pose, i)
    }
  }

  return {
    figure: { live, poses: Array.from({ length: KEYS }, () => makePose()) },
    set: (now: number) => {
      at = now
    },
  }
}
