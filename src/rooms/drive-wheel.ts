import type { Figure } from "./keys"

import { Euler, Matrix4, Quaternion, Vector3 } from "three"

import { makePose } from "./keys"

const TAU = Math.PI * 2
const DEGREE = Math.PI / 180
export const RISE = 6

// The drawing stands in the world, facing the camera of the act. One unit is one point of the
// traced picture, and y goes down as it does there.
export const UNIT = 0.0025
const CENTRE = { x: 950, y: 420 }
export const LOOKED_AT = new Vector3(0, 1, 0)

const FACING = new Quaternion().setFromEuler(
  new Euler(-RISE * DEGREE, 45 * DEGREE, 0, "YXZ")
)

export const DRAWING = new Matrix4()
  .compose(LOOKED_AT, FACING, new Vector3(UNIT, -UNIT, UNIT))
  .multiply(new Matrix4().makeTranslation(-CENTRE.x, -CENTRE.y, 0))

export const steerAt = (time: number) =>
  Math.sin(time * 0.95) * 0.34 + Math.sin(time * 0.57 + 1) * 0.2

export const swayAt = (time: number, amount: number) => ({
  lean: Math.sin(time * 0.95 - 0.5) * 0.006 * amount,
  x: Math.sin(time * 0.95 - 0.9) * 13 * amount,
  y: (Math.sin(time * 7.3) * 1.3 + Math.sin(time * 2.9) * 1.7) * amount,
})

// Behind the windscreen, in front of the driver: the body of the car hides what is under it.
const HUB = new Vector3(1030, 232, -230)
const CABIN = 0.72
const RADIUS = 112
const AXIS = new Vector3(-0.42, 0.55, 0.8).normalize()
const TILT = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), AXIS)
const RING = 56
const M_COLOURS = [0x4f_c4_ff, 0x3d_6b_ff, 0xff_2b_3d]
const RIM = 0xf7_f2_f6
const SPOKE = 0xcf_c3_f5

type Cap = readonly [
  x: number,
  y: number,
  turn: number,
  size: [number, number, number],
  colour: number,
]

const ring = (i: number) => {
  const angle = (i / RING) * TAU
  const fromTop = i - RING / 4
  const mark = Math.abs(fromTop) < 2 ? M_COLOURS[1 - fromTop] : undefined

  return [
    Math.cos(angle) * RADIUS,
    Math.sin(angle) * RADIUS,
    angle,
    [0.047, 0.029, 0.047],
    mark ?? RIM,
  ] satisfies Cap
}

const spoke = (angle: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const out = 42 + Math.floor(i / 2) * 16
    const off = i % 2 === 0 ? -7.5 : 7.5

    return [
      Math.cos(angle) * out - Math.sin(angle) * off,
      Math.sin(angle) * out + Math.cos(angle) * off,
      angle,
      [0.037, 0.034, 0.034],
      SPOKE,
    ] satisfies Cap
  })

const boss = (i: number) =>
  [
    ((i % 4) - 1.5) * 15.5,
    (Math.floor(i / 4) - 1.5) * 15.5,
    0,
    [0.037, 0.037, 0.045],
    SPOKE,
  ] satisfies Cap

const CAPS = [
  ...Array.from({ length: RING }, (_, i) => ring(i)),
  ...[0, Math.PI, -Math.PI / 2].flatMap(spoke),
  ...Array.from({ length: 16 }, (_, i) => boss(i)),
]

const spin = new Quaternion()
const FORWARD = new Vector3(0, 0, 1)

const FACING_WHEEL = FACING.clone().multiply(TILT)
const HUB_PLACE = HUB.clone().applyMatrix4(DRAWING)

export const WHEEL: Figure = {
  live: ({ place, turn }, _, time) => {
    const { x, y } = swayAt(time, 1)

    spin
      .setFromAxisAngle(FORWARD, steerAt(time) * 1.5)
      .premultiply(FACING_WHEEL)
    place
      .multiplyScalar(UNIT * CABIN)
      .applyQuaternion(spin)
      .add(HUB_PLACE)
    place.y -= y * UNIT
    place.x += x * UNIT * Math.SQRT1_2
    place.z -= x * UNIT * Math.SQRT1_2
    turn.premultiply(spin)
  },
  poses: CAPS.map(([x, y, turn, size, colour]) => {
    const [wide, tall, deep] = size

    const pose = makePose(
      [x, y, 0],
      [wide * CABIN, tall * CABIN, deep * CABIN],
      colour
    )

    pose.turn.setFromAxisAngle(FORWARD, turn)

    return pose
  }),
}
