import { CubicBezierCurve3, Vector3 } from "three"

import { clamp, mix, seg, smooth } from "./journey"

type Spot = readonly [x: number, y: number, z: number]

// A cat walks, turns on the spot, or leaps. It faces `yaw` once it is there.
interface Move {
  kind: "leap" | "turn" | "walk"
  at: number
  ms: number
  to: Spot
  yaw: number
  // How far a leap rises above the straight way.
  up?: number
}

export interface Path {
  from: Spot
  yaw: number
  moves: readonly Move[]
}

export interface Step {
  place: Vector3
  yaw: number
  // Steps taken so far, and how much the legs step now, from 0 to 1.
  steps: number
  stepping: number
  // How far each step reaches: a cat that turns on the spot lifts its paws and no more.
  reach: number
  // How far a leap has gone, from 0 to 1, and its slope.
  leap: number
  slope: number
  // Down on bent legs, before a leap and after it.
  low: number
}

export const STRIDE = 0.4

const CROUCH_MS = 260
const LAND_MS = 280
const TURN_STRIDE = 1.5
const RAMP = 0.2

// Slow, then an even pace, then slow: the paws hold the floor only at an even pace.
const pace = (t: number) => {
  const top = 1 / (1 - RAMP)

  if (t < RAMP) {
    return (top * t * t) / (2 * RAMP)
  }

  if (t > 1 - RAMP) {
    return 1 - (top * (1 - t) ** 2) / (2 * RAMP)
  }

  return top * (t - RAMP / 2)
}

const ahead = ([x, y, z]: Spot, yaw: number, by: number) =>
  new Vector3(x + Math.sin(yaw) * by, y, z + Math.cos(yaw) * by)

const wayOf = (from: Spot, yaw: number, move: Move) => {
  const far = Math.hypot(move.to[0] - from[0], move.to[2] - from[2]) * 0.5

  return new CubicBezierCurve3(
    new Vector3(...from),
    ahead(from, yaw, far),
    ahead(move.to, move.yaw, -far),
    new Vector3(...move.to)
  )
}

const angleTo = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from))

const bump = (at: number, from: number, to: number) =>
  Math.sin(seg(at, from, to) * Math.PI)

const walk = (step: Step, way: CubicBezierCurve3, t: number) => {
  const gone = pace(t)
  const heading = way.getTangentAt(gone)

  way.getPointAt(gone, step.place)
  step.yaw = Math.atan2(heading.x, heading.z)
  step.steps += (gone * way.getLength()) / STRIDE
  step.stepping = smooth(seg(t, 0, RAMP)) * (1 - smooth(seg(t, 1 - RAMP, 1)))
  step.reach = 1
}

const turn = (step: Step, move: Move, t: number) => {
  const by = angleTo(step.yaw, move.yaw) * smooth(t)

  step.yaw += by
  step.steps += Math.abs(by) / TURN_STRIDE
  step.stepping = Math.sin(t * Math.PI) ** 0.5
  step.reach = 0.2
}

const leap = (step: Step, from: Spot, move: Move, at: number) => {
  const { ms, to, up = 0.3 } = move
  const t = seg(at, move.at, move.at + ms)
  const rise = to[1] - from[1]
  const far = Math.hypot(to[0] - from[0], to[2] - from[2])
  // A drop leaves the edge at once, a climb rises first: neither cuts a corner.
  const way = rise > 0.3 ? t ** 1.5 : 1 - (1 - t) ** 1.3

  step.yaw += angleTo(step.yaw, move.yaw) * smooth(t)
  step.place.set(
    mix(from[0], to[0], way),
    from[1] + rise * t + up * 4 * t * (1 - t),
    mix(from[2], to[2], way)
  )
  step.leap = t
  step.slope = Math.atan2(rise + up * 4 * (1 - 2 * t), far)
  step.low +=
    0.75 * bump(at, move.at - CROUCH_MS, move.at + 60) +
    0.7 * bump(at, move.at + ms - 40, move.at + ms + LAND_MS)
}

// Lays the path once, and then tells where the cat is at any moment.
export const createPath = ({ from, moves, yaw }: Path) => {
  const starts = moves.map((_, i) => {
    const before = moves[i - 1]

    return { from: before?.to ?? from, yaw: before?.yaw ?? yaw }
  })

  const ways = moves.map((move, i) => {
    const start = starts[i] ?? { from, yaw }

    return wayOf(start.from, start.yaw, move)
  })

  return (at: number) => {
    const step: Step = {
      leap: 0,
      low: 0,
      place: new Vector3(...from),
      reach: 0,
      slope: 0,
      stepping: 0,
      steps: 0,
      yaw,
    }

    for (const [i, move] of moves.entries()) {
      const start = starts[i] ?? { from, yaw }
      const way = ways[i]
      const t = seg(at, move.at, move.at + move.ms)

      if (move.kind === "leap") {
        if (at > move.at - CROUCH_MS) {
          leap(step, start.from, move, at)
        }
      } else if (t > 0 && way) {
        if (move.kind === "walk") {
          walk(step, way, t)
        } else {
          turn(step, move, t)
        }
      }
    }

    step.low = clamp(step.low)

    return step
  }
}
