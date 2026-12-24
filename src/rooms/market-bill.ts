import type { Pose } from "./keys"

import { Color, Matrix4, Vector3 } from "three"

import { mix, seg, smooth } from "./journey"

// The room is dim while the bill is there, so its paint is brighter than paint.
const paint = (colour: number) => new Color(colour).multiplyScalar(2.3)

const PAPER = paint(0x2f_a3_68)
const PRINT = paint(0xcf_f2_d2)
const INK = paint(0x12_5c_3c)

const WIDTH = 1.9
const HEIGHT = 0.84

// A cap is narrower at its front than at its back: this closes the gap between two of them.
const CLOSE_UP = 1.13

interface Piece {
  colour: Color
  high: number
  // How far it stands out of the paper.
  out: number
  wide: number
  x: number
  y: number
}

const COLUMNS = 18
const SIDES = [-1, 1]

const paper = Array.from({ length: COLUMNS * 3 }, (_, i) => ({
  colour: PAPER,
  high: (HEIGHT / 3) * CLOSE_UP,
  out: 0,
  wide: (WIDTH / COLUMNS) * CLOSE_UP,
  x: ((Math.floor(i / 3) + 0.5) / COLUMNS - 0.5) * WIDTH,
  y: (((i % 3) - 1) * HEIGHT) / 3,
}))

const printed = (
  x: number,
  y: number,
  wide: number,
  high: number,
  colour = PRINT,
  out = 0.022
) => ({ colour, high, out, wide, x, y }) satisfies Piece

const disc = (x: number, radius: number, bars: number) =>
  Array.from({ length: bars }, (_, i) => {
    const high = (2 * radius) / bars
    const y = (i - (bars - 1) / 2) * high

    return printed(
      x,
      y,
      2 * Math.sqrt(radius ** 2 - y ** 2),
      high * CLOSE_UP * 1.08
    )
  })

const frame = SIDES.flatMap((side) => [
  ...Array.from({ length: 8 }, (_, i) =>
    printed((i - 3.5) * 0.215, side * 0.335, 0.235, 0.036)
  ),
  ...SIDES.map((half) => printed(side * 0.86, half * 0.165, 0.036, 0.36)),
])

const dollar = [
  [0, 0.115, 0.2, 0.05],
  [-0.08, 0.058, 0.05, 0.13],
  [0, 0, 0.2, 0.05],
  [0.08, -0.058, 0.05, 0.13],
  [0, -0.115, 0.2, 0.05],
  [0, 0.165, 0.045, 0.08],
  [0, -0.165, 0.045, 0.08],
].map(([x = 0, y = 0, wide = 0, high = 0]) =>
  printed(x, y, wide, high, INK, 0.046)
)

const corners = SIDES.flatMap((side) =>
  SIDES.map((half) => printed(side * 0.74, half * 0.215, 0.06, 0.12))
)

export const PIECES: readonly Piece[] = [
  ...paper,
  ...frame,
  ...disc(0, 0.27, 5),
  ...SIDES.flatMap((side) => disc(side * 0.52, 0.11, 3)),
  ...corners,
  ...dollar,
]

const THICK = 0.034

// The bill faces the camera, so its right side is the one near the screens.
const CENTRE = new Vector3(0.2, 1.22, 0.3)
const ALONG = new Vector3(1, 0, -1).normalize()
const FACING = new Vector3(1, 0.62, 1).normalize()
const UP = FACING.clone().cross(ALONG)

export const LEAVES_AT = 5300
const LEAVES_APART = 850
const LEAVE_MS = 950
export const EATEN_BY = LEAVES_AT + LEAVES_APART + LEAVE_MS

const NUDGE = 0.01

// The bill is one sheet: a point of it knows where it is, and the keys follow the sheet.
export const createBill = (screens: Vector3) => {
  const spot = new Vector3()
  const along = new Vector3()
  const up = new Vector3()
  const front = new Vector3()
  const basis = new Matrix4()

  const sheet = (x: number, y: number, at: number, out: Vector3) => {
    const wait = (0.5 - x / WIDTH) * LEAVES_APART
    const gone = seg(at, LEAVES_AT + wait, LEAVES_AT + wait + LEAVE_MS) ** 2
    const twist = gone * Math.PI * 1.2
    const tall = y * (1 - smooth(gone)) ** 0.7
    const wave = Math.sin(x * 3.6 - at / 210) * 0.07 * (1 - gone)

    return out
      .copy(CENTRE)
      .addScaledVector(ALONG, x)
      .lerp(screens, gone)
      .addScaledVector(UP, tall * Math.cos(twist))
      .addScaledVector(FACING, tall * Math.sin(twist) + wave)
  }

  return (pose: Pose, i: number, at: number) => {
    const piece = PIECES[i]

    if (!piece) {
      return
    }

    const { colour, high, out, wide, x, y } = piece

    sheet(x + NUDGE, y, at, along).sub(sheet(x - NUDGE, y, at, spot))
    sheet(x, y + NUDGE, at, up).sub(sheet(x, y - NUDGE, at, spot))

    const long = along.length() / (2 * NUDGE)
    const tall = up.length() / (2 * NUDGE)

    sheet(x, y, at, pose.place)
    pose.colour.copy(colour)
    pose.size.set(
      Math.max(0.0001, wide * long),
      Math.max(0.0001, THICK * mix(0.2, 1, Math.min(1, tall))),
      Math.max(0.0001, high * tall)
    )

    // The last point of the way has no size, and so no side to turn to.
    if (long > 0.001 && tall > 0.001) {
      front.crossVectors(along, up).normalize()
      along.normalize()
      up.crossVectors(along, front)
      pose.turn.setFromRotationMatrix(basis.makeBasis(along, front, up))
      pose.place.addScaledVector(front, out * Math.min(1, tall))
    }
  }
}
