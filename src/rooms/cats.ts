import type { Act } from "./act"
import type { Head } from "./cat-body"
import type { Path } from "./cat-walk"
import type { Desk } from "./secrets"
import type { Vector3 } from "three"

import {
  Color,
  IcosahedronGeometry,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
} from "three"

import { createBlob } from "./blob"
import { createCatBody } from "./cat-body"
import { createPath } from "./cat-walk"
import { mix, seg, smooth } from "./journey"

const MS = 13_600

// Both cats at the bowl, about half of it eaten.
const STILL_AT = 6620

// The head of a cat goes down at each of these, and takes a piece at the bottom.
const GREY_BITES = [5100, 5800, 6500, 7200, 7900]
const CALICO_BITES = [5450, 6150, 6850, 7550, 8250]
const DIP_MS = 520
const GRAB_MS = 220

const QUARTER = Math.PI / 2

interface Story {
  path: Path
  // When it stands up from its nap, and when it lies down again.
  wakes: number
  sleeps: number
  // When it is at the bowl.
  meal: readonly [from: number, to: number]
  bites: readonly number[]
}

// The grey cat takes the left of the bowl, the calico its back: no cat crosses the other.
const GREY: Story = {
  bites: GREY_BITES,
  meal: [4750, 8500],
  path: {
    from: [1.42, 1.75, -1.43],
    moves: [
      { at: 1500, kind: "leap", ms: 620, to: [0.98, 0, -0.1], yaw: -0.32 },
      { at: 2280, kind: "walk", ms: 2500, to: [-0.19, 0, 1.55], yaw: QUARTER },
      { at: 9500, kind: "turn", ms: 620, to: [-0.19, 0, 1.55], yaw: 2.75 },
      { at: 10_050, kind: "walk", ms: 1750, to: [0.98, 0, -0.1], yaw: 2.82 },
      {
        at: 12_020,
        kind: "leap",
        ms: 620,
        to: [1.42, 1.75, -1.43],
        up: 0.5,
        yaw: 1.5,
      },
      {
        at: 12_700,
        kind: "turn",
        ms: 420,
        to: [1.42, 1.75, -1.43],
        yaw: 0,
      },
    ],
    yaw: 0,
  },
  sleeps: 13_350,
  wakes: 900,
}

const CALICO: Story = {
  bites: CALICO_BITES,
  meal: [5150, 8850],
  path: {
    from: [1.33, 0.94, 0.92],
    moves: [
      { at: 1750, kind: "turn", ms: 800, to: [1.33, 0.94, 0.92], yaw: -2.38 },
      { at: 2800, kind: "leap", ms: 560, to: [0.6, 0, 0.15], yaw: -2.38 },
      { at: 3500, kind: "walk", ms: 1650, to: [0.5, 0, 0.9], yaw: 0 },
      { at: 9000, kind: "turn", ms: 620, to: [0.5, 0, 0.9], yaw: QUARTER },
      {
        at: 9900,
        kind: "leap",
        ms: 560,
        to: [1.33, 0.94, 0.92],
        up: 0.4,
        yaw: QUARTER,
      },
      { at: 10_650, kind: "turn", ms: 480, to: [1.33, 0.94, 0.92], yaw: 0.733 },
    ],
    yaw: 0.733,
  },
  sleeps: 11_400,
  wakes: 1450,
}

const SETTLE_MS = 320

// A pulse from 0 up to 1 and back.
const bump = (at: number, from: number, to: number) =>
  Math.sin(seg(at, from, to) * Math.PI)

const span = (at: number, from: number, to: number, soft = 260) =>
  smooth(seg(at, from, from + soft)) * (1 - smooth(seg(at, to - soft, to)))

const chew = (at: number) => Math.abs(Math.sin((at / 260) * Math.PI))

// The head stays over the bowl between two bites, and goes to the bottom of it for each.
const feeding = (at: number, { bites, meal }: Story) => {
  const dip = Math.max(
    ...bites.map((bite) => span(at, bite, bite + DIP_MS, 210))
  )

  return Math.max(span(at, ...meal, 400) * 0.45, dip)
}

// The grey cat looks at the visitor once it has eaten.
const looking = (at: number) => span(at, 8500, 9500, 320)

const greyHead = (at: number) => ({
  down: feeding(at, GREY),
  tilt: looking(at) * 0.16,
  turn: looking(at) * -0.8,
})

const calicoHead = (at: number) => ({
  down: feeding(at, CALICO),
  tilt: 0,
  turn: 0,
})

const DROP_MS = 150
const APART_MS = 70
const FALL_MS = 330
const SWALLOW_MS = 220

// The heap, from the middle of the bowl: the top goes first, so that nothing hangs.
const HEAP = [
  [0.005, 0.235, 0.005],
  [-0.05, 0.185, -0.022],
  [0.046, 0.185, -0.04],
  [0.012, 0.185, 0.057],
  [-0.1, 0.12, 0.034],
  [0, 0.12, -0.106],
  [-0.084, 0.12, -0.067],
  [0.09, 0.12, -0.05],
  [0.095, 0.12, 0.05],
  [-0.006, 0.12, 0.103],
] as const

const MOUTHS = [
  [-0.09, 0.16, 0],
  [0, 0.16, -0.09],
] as const

// Each bite takes one piece, the highest left, to the mouth of the cat that bites.
const GRABS = [
  ...GREY_BITES.map((at) => ({ at: at + GRAB_MS, mouth: MOUTHS[0] })),
  ...CALICO_BITES.map((at) => ({ at: at + GRAB_MS, mouth: MOUTHS[1] })),
].toSorted((a, b) => a.at - b.at)

const KIBBLE = [0x9c_4a_24, 0xbd_69_2c, 0x74_36_1c]

// The food: it drops in the bowl, lies in a heap, and goes away bite by bite.
const createFood = (bowl: Vector3) => {
  const mesh = new InstancedMesh(
    new IcosahedronGeometry(0.061, 1),
    new MeshLambertMaterial({ flatShading: true }),
    HEAP.length
  )

  const piece = new Object3D()
  const colour = new Color()

  for (const i of HEAP.keys()) {
    mesh.setColorAt(i, colour.set(KIBBLE[i % KIBBLE.length] ?? 0))
  }

  mesh.visible = false
  mesh.frustumCulled = false

  const place = (i: number, at: number, shown: number) => {
    const [x, y, z] = HEAP[i] ?? [0, 0, 0]
    const grab = GRABS[i]
    // The bottom of the heap comes first.
    const lands = DROP_MS + (HEAP.length - 1 - i) * APART_MS + FALL_MS
    const fall = seg(at, lands - FALL_MS, lands)
    const bounce = Math.sin(seg(at, lands, lands + 260) * Math.PI) * 0.06
    const gone = grab ? seg(at, grab.at, grab.at + SWALLOW_MS) : 0
    const [mx, my, mz] = grab?.mouth ?? [x, y, z]
    const way = smooth(gone)

    piece.position.set(
      bowl.x + mix(x, mx, way),
      mix(y + (1 - fall * fall) * 0.7 + bounce, my, way) +
        Math.sin(gone * Math.PI) * 0.05,
      bowl.z + mix(z, mz, way)
    )
    // It tumbles as it falls, and stops as it lies.
    piece.rotation.set(i * 1.7 + fall * 4, i * 2.3, fall * 3 + i)
    piece.scale
      .set(1, 0.68, 1)
      .multiplyScalar(seg(fall, 0, 0.25) * (1 - gone ** 2) * shown)
    piece.updateMatrix()
    mesh.setMatrixAt(i, piece.matrix)
  }

  return {
    mesh,
    pose: (at: number, shown: number) => {
      mesh.visible = true

      for (const i of HEAP.keys()) {
        place(i, at, shown)
      }

      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

// A cat that sleeps in the room, and the same cat on its feet: one shows, never both.
const createCat = (
  asleep: Object3D,
  up: ReturnType<typeof createCatBody>,
  { path, sleeps, wakes }: Story
) => {
  const stepAt = createPath(path)
  const shadow = createBlob(0.42, 0.78)
  const size = asleep.scale.clone()

  up.body.visible = false
  shadow.visible = false

  const nap = (at: number, grown: number) => {
    // A squash on each side of the change hides it.
    const squash =
      bump(at, wakes - SETTLE_MS, wakes + SETTLE_MS) +
      bump(at, sleeps - SETTLE_MS, sleeps + SETTLE_MS)

    asleep.scale.x = size.x * grown
    asleep.scale.y *= (1 - squash * 0.25) * grown
    asleep.scale.z = size.z * grown
  }

  return {
    pose: (head: Head, at: number, time: number, grown: number) => {
      const awake = at >= wakes && at < sleeps
      const step = stepAt(at)
      const { x, y, z } = step.place

      up.body.visible = awake
      asleep.visible = !awake
      nap(at, grown)

      // It gets up from its bed, and lies down in it.
      step.low = Math.max(
        step.low,
        1 - smooth(seg(at, wakes, wakes + SETTLE_MS)),
        smooth(seg(at, sleeps - SETTLE_MS, sleeps))
      )
      up.pose(step, head, time, grown)
      shadow.visible = awake && y < 0.9
      shadow.position.set(x, 0.041, z)
      shadow.rotation.z = step.yaw
      shadow.material.opacity = 0.7 * (1 - seg(y, 0, 0.9)) * grown
    },
    rest: () => {
      asleep.scale.copy(size)
      asleep.visible = true
      up.body.visible = false
      shadow.visible = false
    },
    shadow,
  }
}

export const createCats = ({ cats, part, room }: Desk) => {
  const bowl = part("bowl")
  const spot = bowl.position.clone()
  const greyUp = createCatBody(cats.part, "grey-up")
  const calicoUp = createCatBody(cats.part, "luna-up")
  const grey = createCat(part("cat"), greyUp, GREY)
  const calico = createCat(part("luna"), calicoUp, CALICO)
  const food = createFood(spot)

  room.group.add(
    greyUp.body,
    calicoUp.body,
    grey.shadow,
    calico.shadow,
    food.mesh
  )

  const rattle = (at: number) => {
    const first = 1 - seg(at, 0, 620)

    const crunch =
      Math.max(greyHead(at).down, calicoHead(at).down) * chew(at) * 0.02

    bowl.rotation.z = Math.sin(at / 24) * 0.17 * first + crunch
    bowl.position.y = spot.y + Math.abs(Math.sin(at / 48)) * 0.05 * first
  }

  return {
    ms: MS,
    pose: ({ at: now, here, time }) => {
      // As the page leaves, each cat shrinks where it is and grows back at home.
      const at = here < 0.5 ? MS : now
      const grown = Math.max(0.001, Math.abs(2 * here - 1))

      rattle(at)
      // The food shrinks where it is when the page leaves: it keeps the true time.
      food.pose(now, here)
      grey.pose(greyHead(at), at, time, grown)
      calico.pose(calicoHead(at), at, time, grown)
    },
    rest: () => {
      bowl.rotation.z = 0
      bowl.position.copy(spot)
      grey.rest()
      calico.rest()
      food.mesh.visible = false
    },
    stillAt: STILL_AT,
  } satisfies Act
}
