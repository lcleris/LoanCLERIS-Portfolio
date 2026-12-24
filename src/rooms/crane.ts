import type { CutScene } from "./cut-scene"
import type { Pose } from "./keys"
import type { Room } from "./room"
import type { Shot } from "./stops"

import {
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from "three"

import { lengthOf, lower } from "./crane-hook"
import { land, mix, noise, seg, smooth } from "./journey"
import { copyPose, FIGURES, KEYS, makePose, poseKey } from "./keys"
import { cornersOf } from "./overlay"
import { mixShots } from "./stops"

const CREAM = 0xf7_f2_f6
const CORAL = 0xff_6b_57
const VIOLET = 0x7a_63_e0
const SKY = 0x8b_d9_f0
const INK = 0x2a_24_38
const PINK = 0xf2_56_8c

// Brighter than any paint: the front of the house is in the shade.
const LIT = new Color(0xff_d6_5a).multiplyScalar(1.6)

const MS = 12_400

// The house stands, with its flag and its lights: what a visitor with less motion sees.
const STILL_AT = 9600
const OUTRO_AT = 10_500

const WIDE: Shot = [0.05, 1.62, 0.1, 5.5, 45, 20]
const CLOSE: Shot = [0.05, 1, 0.2, 3.1, 45, 18]

// The load falls on the tower, and each key leaves when the load reaches it.
const DROP_AT = 900
const DROP_MS = 350
const FALL_MS = 700
const HIGH = 0.45
const LOW = 2.95

const WALL_AT = 2100
const WALL_APART = 50
const ROOF_AT = 4400
const ROOF_APART = 20
const FLY_MS = 520

const LANDS_AT = 7600
const FLAG_AT = 8000
const LIGHT_AT = 8300
const BACK_AT = 10_500
const BACK_APART = 9
const BACK_MS = 800

// The lengths of the cable, and how far the arm is from the podium.
const LENGTHS = [
  [0, HIGH],
  [1250, LOW],
  [1500, LOW],
  [2500, 0.8],
  [6700, 0.65],
  [LANDS_AT, 2],
  [7800, 2],
  [8600, HIGH],
] as const

const ANGLES = [
  [1700, 0],
  [2700, 0.5],
  [3900, 0.3],
  [4700, 0.55],
  [5900, 0.55],
  [6800, 0],
] as const

// The height of the load when the roof hangs from it and stands on the walls.
const LOAD_ON_ROOF = 1.36

const GROUND = 0.112
const HOUSE = new Vector3(0.04, GROUND, 0.2)
const BRICK = 0.19
const BRICK_SIZE = 0.184
const FLOORS = 3

type Track = readonly (readonly [number, number])[]

const track = (points: Track, at: number) => {
  let [[, value] = [0, 0]] = points

  for (const [i, [to, next]] of points.entries()) {
    const [from] = points[i - 1] ?? [to]

    if (at > from) {
      value = mix(points[i - 1]?.[1] ?? next, next, smooth(seg(at, from, to)))
    }
  }

  return value
}

interface Brick {
  colour: Color
  place: Vector3
  roof: boolean
  window: boolean
}

const wallColour = (x: number, y: number, z: number) => {
  if (z === 3 && x === 2 && y < 2) {
    return VIOLET
  }

  const front = z === 3 && (x === 0 || x === 4)
  const side = x === 5 && (z === 1 || z === 2)

  return y === 1 && (front || side) ? SKY : CREAM
}

type Cell = readonly [x: number, y: number, z: number, colour: number]

const COLUMNS = [0, 1, 2, 3, 4, 5]

const RING = COLUMNS.flatMap((x) => [0, 1, 2, 3].map((z) => [x, z] as const))
  .filter(([x, z]) => x === 0 || x === 5 || z === 0 || z === 3)
  .toSorted(
    (a, b) =>
      Math.atan2(a[1] - 1.5, a[0] - 2.5) - Math.atan2(b[1] - 1.5, b[0] - 2.5)
  )

const WALLS = [0, 1, 2].flatMap((y) =>
  RING.map(([x, z]) => [x, y, z, wallColour(x, y, z)] satisfies Cell)
)

// Two slopes that step up to a ridge, and what closes the two ends below them.
const ROOF = [0, 1, 2].flatMap((step) => {
  const y = FLOORS + step
  const below = [0, 1, 2, 3].slice(step, 4 - step)

  return [
    ...COLUMNS.flatMap((x) => [
      [x, y, step - 1, CORAL] satisfies Cell,
      [x, y, 4 - step, CORAL] satisfies Cell,
    ]),
    ...below.flatMap((z) => [
      [0, y, z, CREAM] satisfies Cell,
      [5, y, z, CREAM] satisfies Cell,
    ]),
  ]
})

const layBricks = () =>
  [...WALLS, ...ROOF].map(
    ([x, y, z, colour]) =>
      ({
        colour: new Color(colour),
        place: new Vector3(x - 2.5, y + 0.5, z - 1.5)
          .multiplyScalar(BRICK)
          .add(HOUSE),
        roof: y >= FLOORS,
        window: colour === SKY,
      }) satisfies Brick
  )

const createFlag = () => {
  const flag = new Group()
  const linen = new PlaneGeometry(0.36, 0.22, 10, 1).translate(0.18, 0, 0)

  const pole = new Mesh(
    new CylinderGeometry(0.011, 0.011, 0.5, 8).translate(0, 0.25, 0),
    new MeshLambertMaterial({ color: INK })
  )

  const cloth = new Mesh(
    linen,
    new MeshLambertMaterial({ color: PINK, side: DoubleSide })
  )

  cloth.position.y = 0.39
  flag.position.set(HOUSE.x, GROUND + (FLOORS + 3) * BRICK, HOUSE.z)
  // It flies to the right of the page.
  flag.rotation.y = Math.PI / 4
  flag.add(pole, cloth)

  return {
    flag,
    pose: (at: number) => {
      const grown =
        land(seg(at, FLAG_AT, FLAG_AT + 450)) *
        (1 - smooth(seg(at, OUTRO_AT - 300, OUTRO_AT)))

      const points = linen.getAttribute("position")

      for (let i = 0; i < points.count; i += 1) {
        const x = points.getX(i)

        points.setZ(i, Math.sin(at / 130 - x * 16) * x * 0.14)
      }

      points.needsUpdate = true
      linen.computeVertexNormals()
      flag.visible = grown > 0.01
      flag.scale.setScalar(Math.max(0.001, grown))
    },
  }
}

const createDust = (group: Group) => {
  const puff = new IcosahedronGeometry(0.16, 2)

  const puffs = Array.from({ length: 12 }, (_, i) => {
    const mesh = new Mesh(puff, new MeshLambertMaterial({ transparent: true }))
    const turn = (i / 12) * Math.PI * 2 + noise(i, 21)

    group.add(mesh)

    return { mesh, turn }
  })

  return (at: number) => {
    const spread = seg(at, DROP_AT + DROP_MS - 60, DROP_AT + DROP_MS + 900)

    for (const [i, { mesh, turn }] of puffs.entries()) {
      const reach = 0.3 + (1 - (1 - spread) ** 3) * (0.6 + noise(i, 22) * 0.4)

      mesh.visible = spread > 0 && spread < 1
      mesh.position.set(
        0.12 + Math.cos(turn) * reach,
        GROUND + 0.1 + spread * 0.2 * noise(i, 23),
        0.1 + Math.sin(turn) * reach
      )
      mesh.scale.setScalar(0.5 + spread * 1.1)
      mesh.material.opacity = (1 - spread) * 0.8
    }
  }
}

const hop = (t: number) => 4 * t * (1 - t)

// Where a key lies once the tower is down: on the podium, around the house to come.
const heapOf = (i: number) => {
  const turn = noise(i, 31) * Math.PI * 2
  const reach = 0.78 + noise(i, 32) * 0.3

  const pose = makePose([
    0.12 + Math.cos(turn) * reach,
    GROUND + 0.09 + (noise(i, 33) > 0.7 ? 0.15 : 0),
    0.1 + Math.sin(turn) * reach,
  ])

  pose.turn.setFromAxisAngle(
    new Vector3(noise(i, 34) - 0.5, 1, noise(i, 35) - 0.5).normalize(),
    noise(i, 36) * 6
  )

  return pose
}

const LEVEL = new Quaternion()

const createBuild = (hung: Vector3) => {
  const bricks = layBricks()
  const heaps = bricks.map((_, i) => heapOf(i))
  const tower = makePose()
  const goal = new Vector3()
  let at = 0

  const fall = (pose: Pose, i: number) => {
    const heap = heaps[i]
    const deep = seg(3.26 - HIGH - tower.place.y, 0, LOW - HIGH)
    const hit = DROP_AT + DROP_MS * Math.sqrt(deep)
    const t = seg(at, hit, hit + FALL_MS)

    if (heap && t > 0) {
      const { y } = pose.place

      pose.place.lerp(heap.place, t)
      pose.place.y =
        mix(y, heap.place.y, t * t) + hop(t) * (0.15 + noise(i, 37) * 0.45)
      pose.turn.slerp(heap.turn, t)
    }
  }

  const rise = (pose: Pose, i: number, brick: Brick) => {
    const { colour, place, roof, window } = brick

    const leaves = roof
      ? ROOF_AT + (i - WALLS.length) * ROOF_APART
      : WALL_AT + i * WALL_APART

    const t = seg(at, leaves, leaves + FLY_MS)

    if (t <= 0) {
      return
    }

    const thud = seg(at, LANDS_AT, LANDS_AT + 350)
    const lights = LIGHT_AT + noise(i, 38) * 700

    goal.copy(place)
    goal.y -= Math.sin(thud * Math.PI) * 0.035 * (place.y - GROUND)

    if (roof && at < LANDS_AT) {
      goal.add(hung)
    }

    pose.place.lerp(goal, smooth(t))
    pose.place.y += hop(t) * (roof ? 0.1 : 0.45)
    pose.turn.slerp(LEVEL, smooth(t))
    pose.size.lerp(goal.setScalar(BRICK_SIZE), t)
    pose.colour.lerp(colour, t)

    if (window) {
      pose.colour.lerp(LIT, seg(at, lights, lights + 120))
    }
  }

  const back = (pose: Pose, i: number) => {
    const leaves = BACK_AT + i * BACK_APART
    const t = smooth(seg(at, leaves, leaves + BACK_MS))

    if (t > 0) {
      pose.place.lerp(tower.place, t)
      pose.place.y += hop(t) * 0.35
      pose.turn.slerp(tower.turn, t)
      pose.size.lerp(tower.size, t)
      pose.colour.lerp(tower.colour, t)
    }
  }

  return {
    figure: {
      live: (pose: Pose, i: number, time: number) => {
        const brick = bricks[i]

        poseKey(FIGURES.building, i, time, false, tower)
        copyPose(pose, tower)

        if (brick) {
          fall(pose, i)
          rise(pose, i, brick)
          back(pose, i)
        }
      },
      poses: Array.from({ length: KEYS }, () => makePose()),
    },
    set: (now: number) => {
      at = now
    },
  }
}

// The crane knocks the tower down, and builds a house with its keys.
export const createCrane = (room: Room) => {
  const arm = room.part("jib")
  const hook = arm?.getObjectByName("hook")
  const start = arm?.rotation.y ?? 0
  const length = hook ? lengthOf(hook) : HIGH
  const group = new Group()
  const hung = new Vector3()
  const above = new Vector3()
  const { flag, pose: poseFlag } = createFlag()
  const poseDust = createDust(group)
  const build = createBuild(hung)

  group.add(flag)
  room.group.add(group)

  if (arm && hook) {
    arm.updateWorldMatrix(true, true)
    hook.getWorldPosition(above)
  }

  const lengthAt = (at: number) =>
    at > DROP_AT && at < DROP_AT + DROP_MS
      ? mix(HIGH, LOW, seg(at, DROP_AT, DROP_AT + DROP_MS) ** 2)
      : track(at < DROP_AT ? LENGTHS.slice(0, 1) : LENGTHS, at)

  const poseArm = (at: number, share: number) => {
    if (!(arm && hook)) {
      return
    }

    const lifeLength = lengthOf(hook)

    arm.rotation.y = mix(arm.rotation.y, start + track(ANGLES, at), share)
    lower(hook, mix(lifeLength, lengthAt(at), share))
    hook.rotation.z = mix(hook.rotation.z, Math.sin(at / 260) * 0.015, share)
    arm.updateWorldMatrix(true, true)
    hook.children[2]?.getWorldPosition(hung)
    hung.set(hung.x - above.x, hung.y - LOAD_ON_ROOF, hung.z - above.z)
  }

  let last = 0

  return {
    figure: build.figure,
    ms: MS,
    outroAt: OUTRO_AT,
    pose: ({ at, call, here, still, way }) => {
      last = at ?? last
      group.visible = here > 0 && at !== undefined

      if (way > 0) {
        const held =
          smooth(seg(last, 0, 600)) * (1 - smooth(seg(last, MS - 1200, MS)))

        build.set(last)
        poseArm(last, held * way)
        poseFlag(last)
        poseDust(last)
      } else if (still && arm && hook) {
        // With less motion nothing else brings the crane back.
        arm.rotation.y = start
        lower(hook, length)
      } else if (hook) {
        hook.rotation.z += Math.sin(call * Math.PI * 6) * (1 - call) * 0.12
      }
    },
    // The whole site, then the house, then the site again.
    shotAt: (at) =>
      mixShots(
        WIDE,
        CLOSE,
        smooth(seg(at, 7700, 8700)) - smooth(seg(at, 9900, 10_700))
      ),
    stillAt: STILL_AT,
    target: () => (arm ? cornersOf(arm) : []),
  } satisfies CutScene
}
