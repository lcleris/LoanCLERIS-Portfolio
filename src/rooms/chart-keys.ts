import type { Figure, Pose } from "./keys"

import { Quaternion, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { BARS, copyPose, FIGURES, makePose } from "./keys"

const STEP = 0.178
const BAR_APART = 2 * STEP + 0.075
const FIRST_X = -0.92
const KEYS_A_FLOOR = 4

// The height of each bar once the arrow is on it: the last one is higher than the walls.
const TALL = [0.85, 1.35, 1.9, 2.5, 3.15]

const FIRST_LANDING = 800
const HOP_MS = 480

export const landsAt = (bar: number) => FIRST_LANDING + bar * HOP_MS
const SQUATS_AT = 3000
export const LAUNCH_AT = 3500
export const HITS_AT = 5300

const TIP_APART = 210
const TIP_MS = 620
const BREAKS_AFTER = 470
const FALL_MS = 650
const BACK_AT = 8300
const BAR_LATER = 320
const FLOOR_LATER = 45
const BACK_MS = 520

const LAST = BARS.length - 1

const placeOf = (i: number) => {
  let before = 0

  for (const [bar, height] of BARS.entries()) {
    const count = height * KEYS_A_FLOOR

    if (i < before + count) {
      return { bar, floor: Math.floor((i - before) / KEYS_A_FLOOR) }
    }

    before += count
  }

  return { bar: LAST, floor: 0 }
}

const hop = (t: number) => 4 * t * (1 - t)

export const barX = (bar: number) => FIRST_X + bar * BAR_APART + STEP / 2

const restOf = (bar: number) => (BARS[bar] ?? 0) * STEP

// The height of a bar: it comes up to meet the arrow, and gives a little under it.
export const heightOf = (bar: number, at: number) => {
  const lands = landsAt(bar)
  const up = land(seg(at, lands - 420, lands - 40))
  const since = seg(at, lands, lands + 420)
  const tall = mix(restOf(bar), TALL[bar] ?? 0, up)
  const dip = Math.sin(since * Math.PI * 2) * (1 - since) * 0.09

  if (bar !== LAST) {
    return tall * (1 - dip)
  }

  // The last bar is a spring: it goes down, and throws the arrow out of the room.
  const squat = smooth(seg(at, SQUATS_AT, LAUNCH_AT - 60))
  const free = seg(at, LAUNCH_AT - 60, LAUNCH_AT + 900)
  const shake = free > 0 ? Math.cos(free * Math.PI * 7) * (1 - free) ** 2 : 1
  const hit = seg(at, HITS_AT, HITS_AT + 120)

  return tall * (1 - dip) * (1 - squat * shake * 0.4) * (1 - hit * 0.18)
}

const Z = new Vector3(0, 0, 1)

const heapOf = (i: number) => {
  const turn = noise(i, 71) * Math.PI * 2
  const reach = Math.sqrt(noise(i, 72)) * 0.92

  const pose = makePose([
    Math.cos(turn) * reach,
    0.09 + (noise(i, 73) > 0.6 ? 0.15 : 0),
    Math.sin(turn) * reach,
  ])

  pose.turn.setFromAxisAngle(
    new Vector3(noise(i, 74) - 0.5, 1, noise(i, 75) - 0.5).normalize(),
    noise(i, 76) * 6
  )

  return pose
}

// The way of the 96 keys: the bars climb, fall on each other, and are stacked again.
export const createChartKeys = () => {
  const { chart } = FIGURES
  const heaps = chart.poses.map((_, i) => heapOf(i))
  const places = chart.poses.map((_, i) => placeOf(i))
  const rest = makePose()
  const lean = new Quaternion()
  let at = 0

  const climb = (pose: Pose, bar: number) => {
    const grown = heightOf(bar, at) / restOf(bar)

    pose.place.y *= grown
    pose.size.y *= grown
  }

  // Each bar tips over its left edge, a little after the one that falls on it.
  const tip = (pose: Pose, bar: number) => {
    const starts = HITS_AT + 80 + (LAST - bar) * TIP_APART
    const angle = seg(at, starts, starts + TIP_MS) ** 2 * 1.15
    const edge = barX(bar) - STEP
    const x = pose.place.x - edge
    const { y } = pose.place

    pose.place.x = edge + x * Math.cos(angle) - y * Math.sin(angle)
    pose.place.y = x * Math.sin(angle) + y * Math.cos(angle)
    pose.turn.premultiply(lean.setFromAxisAngle(Z, angle))

    return starts + BREAKS_AFTER
  }

  const fall = (pose: Pose, i: number, breaks: number) => {
    const heap = heaps[i]
    const t = seg(at, breaks, breaks + FALL_MS)

    if (heap && t > 0) {
      const { y } = pose.place

      pose.place.lerp(heap.place, t)
      pose.place.y =
        mix(y, heap.place.y, t * t) + hop(t) * (0.08 + noise(i, 77) * 0.3)
      pose.turn.slerp(heap.turn, t)
      pose.size.lerp(rest.size, t)
    }
  }

  const back = (pose: Pose, bar: number, floor: number) => {
    const leaves = BACK_AT + bar * BAR_LATER + floor * FLOOR_LATER
    const t = seg(at, leaves, leaves + BACK_MS)

    if (t > 0) {
      pose.place.lerp(rest.place, smooth(t))
      pose.place.y += hop(t) * 0.5
      pose.turn.slerp(rest.turn, smooth(t))
      pose.size.copy(rest.size)
    }
  }

  const figure: Figure = {
    ...chart,
    live: (pose, i, time) => {
      const { bar, floor } = places[i] ?? placeOf(i)

      chart.live?.(pose, i, time)
      copyPose(rest, pose)
      climb(pose, bar)
      fall(pose, i, tip(pose, bar))
      back(pose, bar, floor)
    },
  }

  return {
    figure,
    set: (now: number) => {
      at = now
    },
  }
}
