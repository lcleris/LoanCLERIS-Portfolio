import { Color, Euler, Quaternion, Vector3 } from "three"

import { clamp, mix, noise } from "./journey"

export const KEYS = 96

/** Tosses of the pan per second. */
export const TOSS_RATE = 0.62

const INK = 0x2a_24_38
const WHITE = 0xf7_f2_f6
const LILAC = 0xcf_c3_f5
const CORAL = 0xff_6b_57
const SUN = 0xff_c2_3c
const MINT = 0x62_d8_c6
const VIOLET = 0x7a_63_e0
const PINK = 0xf2_56_8c
const GREEN = 0x4f_c0_8d
const SKY = 0x8b_d9_f0

const SIZE = 0.172
const STEP = 0.178

const TAU = Math.PI * 2
const UP = new Vector3(0, 1, 0)

interface Pose {
  colour: Color
  place: Vector3
  size: Vector3
  turn: Quaternion
}

export interface Figure {
  at?: Vector3
  live?: (pose: Pose, i: number, time: number) => void
  poses: readonly Pose[]
  rest?: number
  shadow?: { radius: number; y: number }
  swing?: number
}

export const makePose = (
  place: [number, number, number] = [0, 0, 0],
  size: number | [number, number, number] = 0,
  colour = WHITE
) =>
  ({
    colour: new Color(colour),
    place: new Vector3(...place),
    size: Array.isArray(size)
      ? new Vector3(...size)
      : new Vector3(size, size, size),
    turn: new Quaternion(),
  }) satisfies Pose

export const copyPose = (to: Pose, from: Pose) => {
  to.colour.copy(from.colour)
  to.place.copy(from.place)
  to.size.copy(from.size)
  to.turn.copy(from.turn)
}

type Add = (
  x: number,
  y: number,
  z: number,
  colour: number,
  size?: number
) => void

const build = (fill: (add: Add) => void) => {
  const poses: Pose[] = []

  fill((x, y, z, colour, size = SIZE) => {
    poses.push(makePose([x, y, z], size, colour))
  })

  if (poses.length > KEYS) {
    throw new Error(`A figure needs ${poses.length} keys of ${KEYS}`)
  }

  while (poses.length < KEYS) {
    poses.push(makePose([0, 0.6, 0]))
  }

  return poses
}

const cellsOf = (rows: readonly string[]) =>
  rows.flatMap((row, y) =>
    row
      .split("")
      .flatMap((cell, x) =>
        cell === "1" ? [[x, rows.length - 1 - y] as const] : []
      )
  )

const keyboardColour = (column: number, row: number) => {
  const accent =
    (row === 0 && column === 0) ||
    (column === 15 && row > 3) ||
    (row === 5 && column > 3 && column < 9)

  if (accent) {
    return PINK
  }

  return column === 15 || (column < 2 && row > 2) || (column > 12 && row > 0)
    ? LILAC
    : WHITE
}

const keyboard: Figure = {
  live: ({ place }, i, time) => {
    place.y -=
      Math.max(0, Math.sin(time * 2.6 + noise(i, 3) * 60) - 0.985) * 1.1
  },
  poses: Array.from({ length: KEYS }, (_, i) => {
    const column = i % 16
    const row = Math.floor(i / 16)

    return makePose(
      [-0.42 + (column - 7.5) * 0.0605, 1.13, -1.07 + (row - 2.5) * 0.061],
      [0.055, 0.05, 0.055],
      keyboardColour(column, row)
    )
  }),
}

const towerColour = (floor: number, corner: boolean) => {
  if (floor > 7) {
    return CORAL
  }

  if (floor === 0) {
    return VIOLET
  }

  return !corner && floor % 2 === 1 ? SKY : WHITE
}

const building: Figure = {
  at: new Vector3(0.12, 0.112, 0.1),
  poses: build((add) => {
    const ring = [0, 1, 2, 3]
      .flatMap((x) => [0, 1, 2].map((z) => [x, z] as const))
      .filter(([x, z]) => x === 0 || x === 3 || z === 0 || z === 2)
      .toSorted(
        (a, b) =>
          Math.atan2(a[1] - 1, a[0] - 1.5) - Math.atan2(b[1] - 1, b[0] - 1.5)
      )

    for (let i = 0; i < KEYS; i += 1) {
      const floor = Math.floor(i / 10)
      const [x, z] = ring[(i + 2) % 10] ?? [0, 0]
      const corner = (x === 0 || x === 3) && z !== 1

      add(
        (x - 1.5) * STEP,
        0.09 + floor * STEP,
        (z - 1) * STEP,
        towerColour(floor, corner)
      )
    }
  }),
  shadow: { radius: 1.06, y: 0.1145 },
  swing: 0.42,
}

const HEART = [
  "011000110",
  "111101111",
  "111111111",
  "111111111",
  "011111110",
  "001111100",
  "000111000",
  "000010000",
]

const heart: Figure = {
  at: new Vector3(0.08, 0.145, 0.42),
  live: ({ place, size }, _, time) => {
    const beat =
      1 +
      0.045 * Math.max(0, Math.sin(time * 4.2)) ** 6 +
      0.03 * Math.max(0, Math.sin(time * 4.2 - 0.9)) ** 6

    place.multiplyScalar(beat)
    size.multiplyScalar(beat)
  },
  poses: build((add) => {
    for (const side of [-0.5, 0.5]) {
      for (const [x, y] of cellsOf(HEART)) {
        const cross =
          side > 0 &&
          ((x === 4 && y > 2 && y < 6) || (y === 4 && x > 2 && x < 6))

        add((x - 4) * STEP, 0.1 + y * STEP, side * STEP, cross ? WHITE : PINK)
      }
    }
  }),
  shadow: { radius: 0.64, y: 0.1445 },
  swing: 0.42,
}

const NUCLEUS = 12
const ORBIT = 28
const ORBIT_TILT = new Euler()
const SPIN = new Euler()

const orbit = ({ place, turn }: Pose, i: number, time: number) => {
  const ring = Math.floor((i - NUCLEUS) / ORBIT)

  const angle =
    (((i - NUCLEUS) % ORBIT) / ORBIT) * TAU + time * (0.55 + ring * 0.12)

  ORBIT_TILT.set(0, 1.2, (ring * Math.PI) / 3 + Math.PI / 6, "ZYX")
  place.set(Math.cos(angle) * 0.86, Math.sin(angle) * 0.86, 0)
  place.applyEuler(ORBIT_TILT)
  place.y += 0.95
  turn.setFromEuler(SPIN.set(angle, angle, 0))
}

const atom: Figure = {
  at: new Vector3(0.12, 0.42, 0.12),
  live: (pose, i, time) => {
    if (i >= NUCLEUS) {
      orbit(pose, i, time)

      return
    }

    pose.place.y -= 0.95
    pose.place.applyAxisAngle(UP, time * 0.8)
    pose.place.y += 0.95
  },
  poses: build((add) => {
    for (let i = 0; i < NUCLEUS; i += 1) {
      const turn = i * 2.39996
      const y = 1 - (i + 0.5) / 6
      const r = Math.sqrt(1 - y * y) * 0.15

      add(
        Math.cos(turn) * r,
        0.95 + y * 0.15,
        Math.sin(turn) * r,
        i % 2 === 1 ? CORAL : WHITE,
        0.17
      )
    }

    for (let i = 0; i < ORBIT * 3; i += 1) {
      const lead = i % ORBIT === 0

      add(0, 0.95, 0, lead ? CORAL : SUN, lead ? 0.17 : 0.1)
    }
  }),
  swing: 0.16,
}

const BARS = [2, 3, 5, 6, 8]
const BAR_COLOURS = [LILAC, 0xb3_a3_f2, 0x9a_86_f0, 0x8a_73_ea, VIOLET]

const chart: Figure = {
  at: new Vector3(0.16, 0.112, 0.22),
  live: ({ place }, _, time) => {
    const floor = Math.round((place.y - 0.09) / STEP)

    place.y +=
      Math.max(0, Math.sin(time * 1.6 - place.x * 2.2)) ** 8 * 0.012 * floor
  },
  poses: build((add) => {
    for (const [bar, height] of BARS.entries()) {
      const x = -0.92 + bar * (2 * STEP + 0.075)

      for (let i = 0; i < height * 4; i += 1) {
        const y = Math.floor(i / 4)

        add(
          x + (i % 2) * STEP,
          0.09 + y * STEP,
          (Math.floor((i % 4) / 2) - 0.5) * STEP,
          y === height - 1 ? PINK : (BAR_COLOURS[bar] ?? VIOLET)
        )
      }
    }
  }),
  shadow: { radius: 0.98, y: 0.1145 },
  swing: 0.42,
}

const COMPUTERS = [
  [-1.1, 0.62, 1.03],
  [1.26, 0.62, 0.95],
  [-1.4, 0.62, -0.57],
  [1.38, 0.62, -0.57],
] as const

const COMPUTER_COLOURS = [SUN, MINT, VIOLET, SKY]
const CORE = 27
const PACKET = 0.075

const packet = ({ place, size }: Pose, i: number, time: number) => {
  const line = (i - CORE) % 4
  const [x, y, z] = COMPUTERS[line] ?? COMPUTERS[0]
  const rank = Math.floor((i - CORE) / 4) / 17
  const run = (rank + time * 0.13) % 1
  const out = line % 2 === 0 ? run : 1 - run

  place.set(x * out, mix(0.7, y, out) + Math.sin(out * Math.PI) * 0.42, z * out)
  size.multiplyScalar(Math.min(1, Math.sin(run * Math.PI) * 2.4))
}

const network: Figure = {
  at: new Vector3(0.12, 0.235, 0.15),
  live: (pose, i, time) => {
    if (i >= CORE) {
      packet(pose, i, time)

      return
    }

    pose.place.y -= 0.7
    pose.place.applyAxisAngle(UP, time * 0.4)
    pose.place.y += 0.7 + Math.sin(time * 1.2) * 0.05
    pose.turn.setFromAxisAngle(UP, time * 0.4)
  },
  poses: build((add) => {
    for (let i = 0; i < CORE; i += 1) {
      add(
        ((i % 3) - 1) * STEP,
        0.7 + ((Math.floor(i / 3) % 3) - 1) * STEP,
        (Math.floor(i / 9) - 1) * STEP,
        i % 2 === 1 ? WHITE : CORAL
      )
    }

    for (let i = CORE; i < KEYS; i += 1) {
      add(0, 0.7, 0, COMPUTER_COLOURS[(i - CORE) % 4] ?? SUN, PACKET)
    }
  }),
}

const VEGETABLES = 40
const VEGETABLE_COLOURS = [CORAL, SUN, GREEN, 0xff_8a_3c, WHITE]
const PAN = [0.62, 1.1, -1.26] as const

const tileColour = (column: number, row: number, i: number) => {
  if ((column + row) % 2 === 1) {
    return 0xbf_ee_e4
  }

  return i % 5 === 0 ? 0xff_d0_dc : WHITE
}

const toss = ({ place, turn }: Pose, i: number, time: number) => {
  const beat = (time * TOSS_RATE) % 1
  const flight = clamp((beat - 0.08 - noise(i, 1) * 0.1) / 0.62)
  const height = Math.sin(flight * Math.PI)
  const angle = noise(i, 2) * TAU
  const spread = Math.sqrt(noise(i, 4)) * 0.2 * (1 + height * 0.5)

  place.set(
    PAN[0] + Math.cos(angle) * spread,
    PAN[1] + noise(i, 5) * 0.07 + height * (0.42 + noise(i, 6) * 0.38),
    PAN[2] + Math.sin(angle) * spread + height * 0.1
  )
  turn.setFromEuler(
    SPIN.set(flight * 9 * (noise(i, 7) - 0.3) + angle, flight * 7 + angle, 0)
  )
}

const service: Figure = {
  live: (pose, i, time) => {
    if (i < VEGETABLES) {
      toss(pose, i, time)
    }
  },
  poses: build((add) => {
    for (let i = 0; i < VEGETABLES; i += 1) {
      add(...PAN, VEGETABLE_COLOURS[i % 5] ?? SUN, 0.078)
    }

    for (let i = 0; i < KEYS - VEGETABLES; i += 1) {
      const column = i % 8
      const row = Math.floor(i / 8)

      add(
        -0.4 + column * 0.194,
        1.12 + row * 0.152,
        -1.945,
        tileColour(column, row, i)
      )
    }
  }).map((pose, i) => {
    if (i >= VEGETABLES) {
      pose.size.set(0.186, 0.144, 0.05)
    }

    return pose
  }),
  // A third of the way through a toss: the food is in the air.
  rest: 0.32 / TOSS_RATE,
}

const disc = (radius: number, edge = false) => {
  const inside = (x: number, z: number) => x * x + z * z <= radius * radius
  const span = [-4, -3, -2, -1, 0, 1, 2, 3, 4]

  return span
    .flatMap((x) => span.map((z) => [x, z] as const))
    .filter(([x, z]) => {
      const deep =
        inside(x + 1, z) &&
        inside(x - 1, z) &&
        inside(x, z + 1) &&
        inside(x, z - 1)

      return inside(x, z) && !(edge && deep)
    })
}

const SCHOOL = new Vector3(0.2, 0.112, 0.3)

const chefHat: Figure = {
  at: SCHOOL,
  poses: build((add) => {
    const layer = (
      cells: readonly (readonly [number, number])[],
      y: number,
      colour: number
    ) => {
      for (const [x, z] of cells) {
        add(x * STEP, 0.09 + y * STEP, z * STEP, colour)
      }
    }

    layer(disc(2.3, true), 0, LILAC)
    layer(disc(2.3, true), 1, WHITE)
    layer(disc(2.3, true), 2, WHITE)
    layer(disc(3.2, true), 3, WHITE)
    layer(disc(3.2, true), 4, WHITE)
    layer(disc(2.3), 5, WHITE)
    layer(disc(1), 6, WHITE)
  }),
  shadow: { radius: 0.91, y: 0.1145 },
  swing: 0.42,
}

const graduationCap: Figure = {
  at: SCHOOL,
  poses: build((add) => {
    for (const y of [0, 1, 2]) {
      for (const [x, z] of disc(2.3, true)) {
        add(x * STEP, 0.3 + y * STEP, z * STEP, y === 0 ? SUN : INK)
      }
    }

    for (let i = 0; i < 49; i += 1) {
      add(
        ((i % 7) - 3) * STEP,
        0.3 + 3 * STEP,
        (Math.floor(i / 7) - 3) * STEP,
        INK
      )
    }

    for (const [x, y] of [
      [0, 4],
      [1, 4],
      [2, 4],
      [3, 4],
      [4, 4],
      [4, 3],
      [4, 2],
      [4, 1],
    ] as const) {
      add(x * STEP, 0.3 + y * STEP, 0, SUN, 0.12)
    }

    add(4 * STEP, 0.32, 0, SUN)
  }),
  shadow: { radius: 0.91, y: 0.1145 },
  swing: 0.42,
}

const TILE = 0.215
const FLOORS = [0.14, 0.74, 1.34] as const
const PLATE = 25
const TILES = PLATE * FLOORS.length
const PLATE_COLOURS = [VIOLET, MINT, WHITE] as const

/** What stands on the floors: floor, x, z, width, height, depth, colour. */
const BLOCKS = [
  // The infrastructure: containers.
  [0, 2, 0, 0.18, 0.16, 0.18, SKY],
  [0, 2, 2, 0.18, 0.16, 0.18, CORAL],
  [0, 1, 2, 0.18, 0.16, 0.18, WHITE],
  [0, -1, 2, 0.18, 0.16, 0.18, SUN],
  // The API: its services.
  [1, 1.5, -0.5, 0.34, 0.1, 0.58, INK],
  [1, -1.5, 2, 0.13, 0.1, 0.13, WHITE],
  [1, -0.5, 2, 0.13, 0.1, 0.13, SUN],
  [1, 0.5, 2, 0.13, 0.1, 0.13, WHITE],
  // The interface: a window with its three dots, a side bar, a picture and two cards.
  [2, -2, -2, 0.09, 0.05, 0.09, CORAL],
  [2, -1.4, -2, 0.09, 0.05, 0.09, SUN],
  [2, -0.8, -2, 0.09, 0.05, 0.09, GREEN],
  [2, -1.75, 0.5, 0.2, 0.05, 0.74, LILAC],
  [2, 0.65, -0.35, 0.72, 0.05, 0.42, PINK],
  [2, -0.1, 1.45, 0.34, 0.05, 0.28, SKY],
  [2, 1.5, 1.45, 0.34, 0.05, 0.28, SKY],
] as const

// The data goes up through the floors, one key at each side the camera sees.
const layers: Figure = {
  at: new Vector3(0.16, 0.112, 0.3),
  live: ({ place, size }, i, time) => {
    const floor = i < TILES ? Math.floor(i / PLATE) : BLOCKS[i - TILES]?.[0]

    if (floor !== undefined) {
      place.y += Math.sin(time * 1.1 + floor * 0.9) * 0.025

      return
    }

    const way = (time * 0.32 + noise(i, 5)) % 1

    place.y = mix(FLOORS[0], FLOORS[2], way)
    size.multiplyScalar(clamp(Math.sin(way * Math.PI) * 4))
  },
  poses: [
    ...FLOORS.flatMap((y, floor) =>
      Array.from({ length: PLATE }, (_, i) => {
        const x = (i % 5) - 2
        const z = Math.floor(i / 5) - 2

        return makePose(
          [x * TILE, y, z * TILE],
          [TILE * 0.96, 0.08, TILE * 0.96],
          floor === 2 && z === -2 ? INK : PLATE_COLOURS[floor]
        )
      })
    ),
    ...BLOCKS.map(([floor, x, z, width, height, depth, colour]) =>
      makePose(
        [x * TILE, FLOORS[floor] + 0.04 + height / 2, z * TILE],
        [width, height, depth],
        colour
      )
    ),
    ...[-1.5, 0, 1.5].flatMap((side) => [
      makePose([2.9 * TILE, 0.7, side * TILE], 0.085, SUN),
      makePose([side * TILE, 0.7, 2.9 * TILE], 0.085, CORAL),
    ]),
  ],
  rest: 1.2,
  shadow: { radius: 0.92, y: 0.1145 },
}

const FLAP = [
  "110000000011",
  "011000000110",
  "001100001100",
  "000110011000",
  "000011110000",
  "000001100000",
]

const envelope: Figure = {
  at: new Vector3(0.05, 0.5, 0.62),
  live: ({ place }, _, time) => {
    place.y += Math.sin(time * 1.3) * 0.05
  },
  poses: build((add) => {
    for (let i = 0; i < KEYS; i += 1) {
      const x = i % 12
      const y = Math.floor(i / 12)
      const flap = FLAP[7 - y]?.[x] === "1"

      add(
        (x - 5.5) * STEP * 0.88,
        0.09 + y * STEP * 0.88,
        flap ? 0.03 : 0,
        flap ? PINK : WHITE,
        SIZE * 0.88
      )
    }
  }),
  shadow: { radius: 1.3, y: 0.034 },
  swing: 0.3,
}

export const FIGURES = {
  atom,
  building,
  chart,
  chefHat,
  envelope,
  graduationCap,
  heart,
  keyboard,
  layers,
  network,
  service,
}

const SWING = new Quaternion()

export const poseKey = (
  figure: Figure,
  i: number,
  time: number,
  still: boolean,
  out: Pose
) => {
  const pose = figure.poses[i]

  if (!pose) {
    return
  }

  const now = still ? (figure.rest ?? 0) : time

  copyPose(out, pose)
  figure.live?.(out, i, now)

  if (figure.at) {
    const angle =
      figure.swing === undefined
        ? 0
        : Math.PI / 4 + Math.sin(now * 0.45) * figure.swing

    SWING.setFromAxisAngle(UP, angle)
    out.place.applyQuaternion(SWING).add(figure.at)
    out.turn.premultiply(SWING)
  }
}
