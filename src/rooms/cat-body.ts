import type { Step } from "./cat-walk"
import type { Object3D } from "three"

import { STRIDE } from "./cat-walk"
import { clamp, mix, seg, smooth } from "./journey"

export interface Head {
  // Nose to the ground.
  down: number
  turn: number
  tilt: number
}

// The part of a step a paw spends on the floor, and how high it comes off it.
const DUTY = 0.6
const LIFT = 0.06

// When each paw begins its step. Two that face each other across the body almost go together.
const LEGS = [
  { end: "front", side: "left", starts: 0 },
  { end: "hind", side: "right", starts: 0.12 },
  { end: "front", side: "right", starts: 0.5 },
  { end: "hind", side: "left", starts: 0.62 },
] as const

type End = (typeof LEGS)[number]["end"]

interface Foot {
  // Ahead of its joint, and above the ground.
  ahead: number
  up: number
}

// Where a paw is under a cat that walks: still on the floor, then forward through the air.
export const footOf = (
  { reach, stepping, steps }: Pick<Step, "reach" | "stepping" | "steps">,
  starts: number
) => {
  const at = (((steps - starts) % 1) + 1) % 1
  const half = (STRIDE * DUTY) / 2

  if (at < DUTY) {
    return {
      ahead: mix(half, -half, at / DUTY) * reach * stepping,
      up: 0,
    } satisfies Foot
  }

  const swing = (at - DUTY) / (1 - DUTY)

  return {
    ahead: mix(-half, half, smooth(swing)) * reach * stepping,
    up: Math.sin(swing * Math.PI) * LIFT * stepping,
  } satisfies Foot
}

// The paws through a leap, from their joint: the hind legs push and trail, the front ones reach.
const LEAP: Record<End, readonly (readonly [number, number, number])[]> = {
  front: [
    [0, 0.02, -0.2],
    [0.18, 0.08, -0.13],
    [0.5, 0.15, -0.14],
    [0.85, 0.1, -0.21],
    [1, 0.03, -0.21],
  ],
  hind: [
    [0, -0.08, -0.21],
    [0.18, -0.17, -0.16],
    [0.5, -0.16, -0.12],
    [0.85, 0.05, -0.15],
    [1, 0.04, -0.2],
  ],
}

const inAir = (end: End, t: number) => {
  const frames = LEAP[end]

  const next = Math.max(
    1,
    frames.findIndex(([at]) => at >= t)
  )

  const [from, z, y] = frames[next - 1] ?? [0, 0, -0.2]
  const [to, nextZ, nextY] = frames[next] ?? [1, z, y]
  const k = smooth(seg(t, from, to))

  return [mix(z, nextZ, k), mix(y, nextY, k)] as const
}

// Two halves of one length: the knee goes where it must for the paw to be there.
const bend = (
  leg: Object3D,
  knee: Object3D,
  [z, y]: readonly [number, number],
  way: 1 | -1
) => {
  const half = -knee.position.y
  const long = clamp(Math.hypot(z, y), 0.05, half * 1.995)
  const fold = Math.acos(long / (2 * half))

  leg.rotation.x = Math.atan2(-z, -y) + way * fold
  knee.rotation.x = -2 * way * fold
}

const UPRIGHT_LOW = 0.44

export const createCatBody = (
  find: (name: string) => Object3D,
  name: string
) => {
  const body = find(name)
  const head = find(`${name}-head`)
  const tail = find(`${name}-tail`)
  const tall = body.position.y
  const neck = head.position.clone()

  const legs = LEGS.map(({ end, side, starts }) => ({
    end,
    joint: find(`${name}-${end}-${side}`),
    knee: find(`${name}-${end}-${side}-paw`),
    starts,
  }))

  const poseLegs = (step: Step, height: number, pitch: number) => {
    const flying = seg(step.leap, 0, 0.14) * (1 - seg(step.leap, 0.9, 1))
    const cos = Math.cos(pitch)
    const sin = Math.sin(pitch)

    for (const { end, joint, knee, starts } of legs) {
      const { y, z } = joint.position
      const foot = footOf(step, starts)
      // From the joint to the paw on the ground, turned into the axes of the body.
      const down = foot.up - (height + y * cos - z * sin)
      const out = z + foot.ahead - (z * cos + y * sin)
      const [airZ, airY] = inAir(end, step.leap)

      bend(
        joint,
        knee,
        [
          mix(out * cos - down * sin, airZ, flying),
          mix(down * cos + out * sin, airY, flying),
        ],
        end === "front" ? 1 : -1
      )
    }
  }

  return {
    body,
    pose: (step: Step, look: Head, time: number, size: number) => {
      const beat = step.steps * Math.PI * 2
      const flying = seg(step.leap, 0, 0.12) * (1 - seg(step.leap, 0.82, 1))
      const eating = look.down
      const low = clamp(step.low + eating * 0.3)

      const height =
        tall * mix(0.97, UPRIGHT_LOW, low) +
        Math.sin(beat * 2) * 0.007 * step.stepping

      const pitch = clamp(-step.slope * 0.6, -0.75, 0.6) * flying + eating * 0.3

      body.position.copy(step.place)
      body.position.y += height * size
      body.rotation.set(
        pitch,
        step.yaw,
        Math.sin(beat) * 0.035 * step.stepping,
        "YXZ"
      )
      body.scale.setScalar(size)
      poseLegs(step, height, pitch)

      head.position.set(
        neck.x,
        neck.y - eating * 0.03 - Math.sin(beat * 2) * 0.006 * step.stepping,
        neck.z + eating * 0.03
      )
      // The eyes stay level while the body tips.
      head.rotation.set(
        eating * 0.75 - pitch * 0.6 * flying,
        look.turn,
        look.tilt,
        "YXZ"
      )
      tail.rotation.set(
        -0.25 - eating * 0.35 - flying * 0.7 - step.low * 0.5,
        0,
        Math.sin(time * 2.3) * 0.16 + Math.sin(beat) * 0.12 * step.stepping
      )
    },
  }
}
