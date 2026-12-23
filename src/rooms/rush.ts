import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"

import {
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { squareAt } from "./overlay"
import { mixShots } from "./stops"

const INK = 0x2a_24_38
const WHITE = 0xff_ff_ff
const SUN = 0xff_c2_3c
const CORAL = 0xff_6b_57
const LEAF = 0x2f_b3_9b
const CRUST = 0xe9_a9_5f

const MS = 11_600

// The towers are full, and the camera wears the hat: what a visitor with less motion sees.
const STILL_AT = 8200

const OUTRO_AT = 9700

const WIDE: Shot = [0, 1.12, -0.75, 4.2, 44, 25]
const CLOSE: Shot = [1.1, 1.2, 0.5, 2.5, 44, 17]

const BELL_HALF = 0.35
const BELL = new Vector3(-0.22, 0.98, 0.58)
const RINGS = [0, 9000]
const RING_MS = 700

// When each plate leaves the stove: the service gets faster and faster.
const LEAVES = [
  1100, 1900, 2600, 3200, 3700, 4100, 4450, 4750, 5000, 5250, 5450, 5650, 5850,
  6050, 6250,
]

const PLATE_MS = 620
const TOWERS = [-1.14, -0.72, -0.3] as const
const TABLE_Y = 0.985
const TOWER_Z = 0.24
const STOREY = 0.105
const CLEARED_AT = 9400

const FLAME = new Vector3(0.62, 1.12, -1.26)
const FLAME_AT = 5300
const FLAME_MS = 1900
const TONGUES = 22

const HAT_AT = 5600
const HAT_MS = 1100
const HAT_BACK_AT = 10_000
const HAT_TO = new Vector3(1.5, 1.45, 1.02)

const TURN_AT = 7200
const TURN_MS = 700
const TURN_BACK_AT = 9300

// Where the TV camera looks the visitor in the eye.
const TURNED = Math.PI * 0.8

const solid = (color: number) => new MeshLambertMaterial({ color })
const ball = new SphereGeometry(1, 18, 12)

const lathe = (points: readonly (readonly [number, number])[]) =>
  new LatheGeometry(
    points.map(([x, y]) => new Vector2(x, y)),
    36
  )

const piece = (
  parent: Group,
  color: number,
  [x, y, z]: readonly [number, number, number],
  [wide, tall, deep]: readonly [number, number, number]
) => {
  const mesh = new Mesh(ball, solid(color))

  mesh.position.set(x, y, z)
  mesh.scale.set(wide, tall, deep)
  parent.add(mesh)
}

const PLATE = lathe([
  [0, 0],
  [0.1, 0],
  [0.165, 0.025],
  [0.16, 0.035],
  [0.1, 0.012],
  [0, 0.012],
])

interface Dish {
  from: Vector3
  serve: (plate: Group) => void
}

const DISHES: readonly Dish[] = [
  // A golden pie from the oven, with a leaf on it.
  {
    from: new Vector3(0.28, 0.5, -0.95),
    serve: (plate) => {
      piece(plate, CRUST, [0, 0.03, 0], [0.095, 0.045, 0.095])
      piece(plate, LEAF, [0, 0.076, 0], [0.034, 0.008, 0.018])
    },
  },
  // Vegetables from the pan.
  {
    from: new Vector3(0.62, 1.2, -1.26),
    serve: (plate) => {
      for (const i of [0, 1, 2, 3, 4, 5]) {
        const turn = i * 1.05

        piece(
          plate,
          [CORAL, SUN, LEAF][i % 3] ?? SUN,
          [
            Math.cos(turn) * 0.05,
            0.035 + (i % 2) * 0.02,
            Math.sin(turn) * 0.05,
          ],
          [0.03, 0.026, 0.03]
        )
      }
    },
  },
  // A bowl of soup from the pot.
  {
    from: new Vector3(-0.12, 1.4, -1.74),
    serve: (plate) => {
      piece(plate, WHITE, [0, 0.03, 0], [0.1, 0.05, 0.1])
      piece(plate, SUN, [0, 0.062, 0], [0.078, 0.022, 0.078])
    },
  },
]

const createPlates = (group: Group) => {
  const plates = LEAVES.flatMap((leaves, i) => {
    const dish = DISHES[i % DISHES.length]

    if (!dish) {
      return []
    }

    const plate = new Group()

    plate.add(new Mesh(PLATE, solid(WHITE)))
    dish.serve(plate)
    group.add(plate)

    return [{ from: dish.from, i, leaves, plate }]
  })

  return (at: number) => {
    for (const { from, i, leaves, plate } of plates) {
      const tower = i % TOWERS.length
      const storey = Math.floor(i / TOWERS.length)
      const t = smooth(seg(at, leaves, leaves + PLATE_MS))
      const cleared = CLEARED_AT + (LEAVES.length - i) * 45
      const gone = seg(at, cleared, cleared + 220)
      // The higher the storey, the wider it swings.
      const swing = Math.sin(at / 210 + tower * 2) * storey ** 1.4 * 0.009

      plate.visible = at > leaves && gone < 1
      plate.position.set(
        mix(from.x, (TOWERS[tower] ?? 0) + swing, t),
        mix(from.y, TABLE_Y + storey * STOREY, t) +
          0.75 * 4 * t * (1 - t) +
          gone * 0.2,
        mix(from.z, TOWER_Z, t)
      )
      plate.rotation.y = t * Math.PI * 2
      plate.scale.setScalar(Math.max(0.001, 1 - gone))
    }
  }
}

const createFlame = (group: Group) => {
  const drop = new IcosahedronGeometry(0.15, 2)

  const tongues = Array.from({ length: TONGUES }, (_, i) => {
    const tongue = new Mesh(
      drop,
      new MeshBasicMaterial({ color: i % 2 === 0 ? CORAL : SUN })
    )

    group.add(tongue)

    return tongue
  })

  return (at: number) => {
    const burns = seg(at, FLAME_AT, FLAME_AT + FLAME_MS)
    const force = smooth(seg(burns, 0, 0.15)) * (1 - smooth(seg(burns, 0.6, 1)))

    for (const [i, tongue] of tongues.entries()) {
      const rise = (at / 420 + noise(i, 1)) % 1
      const heart = i % 2 === 1
      const size = force * (1 - rise) * (heart ? 0.6 : 0.8 + noise(i, 2) * 0.6)
      // The yellow heart of the fire is in front of the rest, at the same place on the screen.
      const nearer = heart ? 0.14 : 0

      tongue.visible = size > 0.01
      tongue.position.set(
        FLAME.x + nearer + (noise(i, 3) - 0.5) * 0.3 * (1 - rise),
        FLAME.y + rise * 1.05 * force + nearer * 0.66,
        FLAME.z + nearer + (noise(i, 4) - 0.5) * 0.3 * (1 - rise)
      )
      tongue.scale.set(size, size * 1.6, size)
    }
  }
}

// The bell of the room is baked in the table: this one goes over it, and rings.
const createBell = (group: Group) => {
  const bell = new Group()

  bell.add(
    new Mesh(
      lathe([
        [0.096, 0.02],
        [0.082, 0.03],
        [0.077, 0.066],
        [0.045, 0.098],
        [0, 0.108],
      ]),
      solid(SUN)
    )
  )
  piece(bell, INK, [0, 0.116, 0], [0.02, 0.018, 0.02])
  bell.position.copy(BELL)
  group.add(bell)

  return bell
}

const hop = (t: number) => 4 * t * (1 - t)

// The dinner rush of the kitchen, from the bell that starts it to the bell that ends it.
export const createRush = (room: Room) => {
  const group = new Group()
  const bell = createBell(group)
  const posePlates = createPlates(group)
  const poseFlame = createFlame(group)
  const pot = room.part("pot")
  const hat = room.part("hat")
  const tv = room.part("camera")
  const potY = pot?.position.y ?? 0
  const looks = tv?.rotation.y ?? 0
  const hook = hat?.position.clone() ?? new Vector3()

  room.group.add(group)

  const poseBell = (at: number, call: number) => {
    let swing = Math.sin(call * Math.PI * 6) * (1 - call) * 0.14
    let dip = 0

    for (const rings of RINGS) {
      const ring = seg(at, rings, rings + RING_MS)

      swing += Math.sin(ring * Math.PI * 8) * (1 - ring) * 0.22
      dip += Math.sin(seg(at, rings, rings + 160) * Math.PI) * 0.3
    }

    bell.rotation.z = swing
    bell.scale.y = 1 - dip
  }

  const poseHat = (at: number) => {
    const there = smooth(seg(at, HAT_AT, HAT_AT + HAT_MS))
    const back = smooth(seg(at, HAT_BACK_AT, HAT_BACK_AT + HAT_MS))
    const flight = hop(there) - hop(back)

    hat?.position.lerpVectors(hook, HAT_TO, there - back)

    if (hat) {
      hat.position.y += Math.abs(flight) * 1.1
      // Its back has the dark of the wall it hangs on, so it leans and does not turn.
      hat.rotation.z = flight * 0.5
    }
  }

  const poseTv = (at: number) => {
    if (tv) {
      const turned =
        land(seg(at, TURN_AT, TURN_AT + TURN_MS)) -
        smooth(seg(at, TURN_BACK_AT, TURN_BACK_AT + TURN_MS))

      tv.rotation.y = mix(looks, TURNED, turned)
    }
  }

  return {
    ms: MS,
    outroAt: OUTRO_AT,
    pose: ({ at = 0, call, here }) => {
      const boils = seg(at, 700, 6000) * (1 - seg(at, 6000, 6600))

      group.visible = here > 0
      group.scale.setScalar(Math.max(0.001, here))
      poseBell(at, call)
      posePlates(at)
      poseFlame(at)
      poseHat(at)
      poseTv(at)

      if (pot) {
        pot.position.y = potY + Math.abs(Math.sin(at / 65)) * boils * 0.05
      }
    },
    // The whole kitchen, then the TV camera in its hat, then the kitchen again.
    shotAt: (at) =>
      mixShots(
        WIDE,
        CLOSE,
        smooth(seg(at, 6500, 7500)) - smooth(seg(at, 8900, 9700))
      ),
    stillAt: STILL_AT,
    target: (camera) =>
      squareAt(bell.getWorldPosition(new Vector3()), BELL_HALF, camera),
  } satisfies CutScene
}
