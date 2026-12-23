import type { Act, Moment } from "./act"
import type { Room } from "./room"
import type { Object3D } from "three"

import { CatmullRomCurve3, Group, Quaternion, Vector3 } from "three"

import { CAR, CYAN, LAMPS, pointsOf } from "./drive-car"
import { createNeon, PANE } from "./drive-neon"
import {
  CABIN_FRAGMENT,
  paint,
  PAINT_FRAGMENT,
  paintAreas,
} from "./drive-paint"
import { createRoad } from "./drive-road"
import {
  DRAWING,
  LOOKED_AT,
  RISE,
  steerAt,
  swayAt,
  UNIT,
  WHEEL,
} from "./drive-wheel"
import { mix, seg, smooth } from "./journey"

const MS = 14_000
const OUTRO = 12_000
const READY = 4500
const DRAW = [1500, 3900] as const
const ERASE = [12_450, 13_100] as const
const SPEED = 13

const TAU = Math.PI * 2
const DEGREE = Math.PI / 180

// A wheel as we see it: the rim is a circle seen from the side, and its middle lies deeper.
interface Rim {
  boss: { x: number; y: number }
  middle: { x: number; y: number }
  size: { x: number; y: number }
}

const RIMS: readonly Rim[] = [
  {
    boss: { x: 1066, y: 646 },
    middle: { x: 1085, y: 645 },
    size: { x: 75, y: 159 },
  },
  {
    boss: { x: 1748, y: 584 },
    middle: { x: 1766, y: 586 },
    size: { x: 51, y: 129 },
  },
]

const SPOKES = 10
const SPOKE_POINTS = 5

const layRim = (
  { boss: axle, middle, size }: Rim,
  share: number,
  angle: number,
  out: Vector3
) => {
  const deep = (1 - share) ** 1.4

  return out.set(
    middle.x + Math.cos(angle) * share * size.x + (axle.x - middle.x) * deep,
    middle.y + Math.sin(angle) * share * size.y + (axle.y - middle.y) * deep,
    0
  )
}

const spokeAngle = (i: number, share: number) => {
  const pair = Math.floor(i / 2) * (TAU / 5)
  const side = i % 2 === 0 ? -1 : 1

  return pair + side * mix(0.1, 0.3, share ** 1.5) + 0.12 * share * share
}

const spokePoints = (rim: Rim, i: number, turned: number) =>
  Array.from({ length: SPOKE_POINTS }, (_, n) => {
    const share = mix(0.14, 1, n / (SPOKE_POINTS - 1))

    return layRim(rim, share, spokeAngle(i, share) - turned, new Vector3())
  })

const rimLines = () => {
  const lines = RIMS.flatMap((rim, wheel) => {
    const from = 0.5 + wheel * 0.08

    const circle = (share: number, thick: number) => ({
      from,
      points: Array.from({ length: 49 }, (_, i) =>
        layRim(rim, share, (i / 48) * TAU, new Vector3())
      ),
      thick,
      to: from + 0.22,
      tone: 0xe4_f2_ff,
    })

    return [
      circle(1, 3.2),
      circle(0.13, 2.4),
      ...Array.from({ length: SPOKES }, (_, i) => ({
        from: from + 0.1 + i * 0.012,
        points: spokePoints(rim, i, 0),
        thick: 2.8,
        to: from + 0.3 + i * 0.012,
        tone: 0x9f_d4_ff,
      })),
    ]
  })

  return lines
}

const layWheels = (neon: ReturnType<typeof createNeon>, turned: number) => {
  for (const [wheel, rim] of RIMS.entries()) {
    for (let i = 0; i < SPOKES; i += 1) {
      neon.lay(wheel * (SPOKES + 2) + 2 + i, spokePoints(rim, i, turned))
    }
  }
}

const BENDS = [
  [1, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
] as const

const PIECES = 5

// The edge of the window in five pieces of tube, one for each poster.
const paneTubes = () => {
  const { half, round, x, y } = PANE

  const corners = BENDS.map(([right, down], corner) =>
    Array.from({ length: 13 }, (_, i) => {
      const angle = ((corner - 1 + i / 12) * TAU) / 4

      return new Vector3(
        x + right * (half.x - round) + Math.cos(angle) * round,
        y + down * (half.y - round) + Math.sin(angle) * round,
        0
      )
    })
  )

  const edge = corners.flatMap((bend, corner) => {
    const from = bend.at(-1) ?? new Vector3()
    const to = corners[(corner + 1) % corners.length]?.[0] ?? from

    return [
      ...bend,
      ...Array.from({ length: 11 }, (_, i) =>
        from.clone().lerp(to, (i + 1) / 12)
      ),
    ]
  })

  return Array.from({ length: PIECES }, (_, piece) => {
    const first = Math.round((piece * edge.length) / PIECES)
    const last = Math.round(((piece + 1) * edge.length) / PIECES)

    return [...edge, ...edge.slice(0, 1)].slice(first, last + 1)
  })
}

const frameLines = () =>
  paneTubes().map((points, i) => ({
    from: 0.3 + i * 0.05,
    points,
    thick: 5.5,
    to: 0.8 + i * 0.05,
    tone: CYAN,
  }))

// The light of the five posters goes to where the edge of the window begins.
const sparkLines = () => {
  const toDrawing = DRAWING.clone().invert()

  return paneTubes().map(([end = new Vector3()], i) => {
    const poster = new Vector3(0.42 + (i - 2) * 0.6, 2.4, -1.9).applyMatrix4(
      toDrawing
    )

    const middle = poster.clone().lerp(end, 0.5)

    middle.y -= 120

    return {
      from: i * 0.05,
      glow: 70,
      points: new CatmullRomCurve3([poster, middle, end]).getPoints(28),
      thick: 5,
      to: 0.5 + i * 0.05,
      tone: CYAN,
    }
  })
}

const SEAT = {
  place: new Vector3(1106, 159, -560).applyMatrix4(DRAWING),
  scale: 0.76,
  turn: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 197 * DEGREE),
}

const FACE_HEIGHT = 1.43

const settle = (part: Object3D | undefined, to: number[], way: number) => {
  const { rotation } = part ?? {}

  rotation?.set(
    mix(rotation.x, to[0] ?? 0, way),
    mix(rotation.y, to[1] ?? 0, way),
    mix(rotation.z, to[2] ?? 0, way)
  )
}

const createDriver = (room: Room) => {
  const foot = room.part("foot")
  const chair = room.part("chair")
  const forearm = room.part("forearm")
  const face = room.part("face")
  const moved = [foot, chair, forearm, face].filter((part) => !!part)

  const home = moved.map(
    (part) => [part, part.position.clone(), part.quaternion.clone()] as const
  )

  const start = foot?.position.clone() ?? new Vector3()
  const facing = foot?.quaternion.clone() ?? new Quaternion()
  const seat = new Vector3()

  return {
    pose: ({ at, here, time }: Moment, sway: ReturnType<typeof swayAt>) => {
      const back = here * (1 - smooth(seg(at, 12_900, 13_950)))
      const still = smooth(seg(at, 100, 1000)) * back
      const sits = smooth(seg(at, 850, 2250)) * back
      const steer = steerAt(time)

      settle(chair, [0, 0, 0], still)
      settle(forearm, [-1.2 + steer * 0.25, 0, 0], still)
      settle(face, [0, steer * 0.4, steer * 0.1], still)

      if (foot) {
        const size = foot.scale.x * mix(1, SEAT.scale, sits)

        seat
          .copy(SEAT.place)
          .setY(SEAT.place.y - FACE_HEIGHT * SEAT.scale - sway.y * UNIT)
        foot.position.lerpVectors(start, seat, sits)
        foot.position.y += Math.sin(sits * Math.PI) * 0.35
        foot.quaternion.slerpQuaternions(facing, SEAT.turn, sits)
        foot.scale.setScalar(size)
      }
    },
    rest: () => {
      for (const [part, position, quaternion] of home) {
        part.position.copy(position)
        part.quaternion.copy(quaternion)
      }
    },
  }
}

const lineOf = ({ d, ...stroke }: (typeof CAR)[number]) => ({
  ...stroke,
  points: pointsOf(d),
})

const createCar = () => {
  const areas = paintAreas()

  const paints = [
    paint(areas, { deep: 850, fragmentShader: CABIN_FRAGMENT, order: 3 }),
    paint(areas, { deep: 0, fragmentShader: PAINT_FRAGMENT, order: 5 }),
  ]

  const lines = createNeon(CAR.map(lineOf), { order: 7 })
  const rims = createNeon(rimLines(), { order: 7 })

  const lamps = createNeon(
    LAMPS.map((lamp) => ({ ...lineOf(lamp), glow: 210 })),
    { order: 8 }
  )

  const tubes = [lines, rims, lamps]
  const group = new Group()

  group.add(...paints.map(({ mesh }) => mesh), ...tubes.map(({ mesh }) => mesh))

  return {
    group,
    pose: ({
      drawn,
      flash,
      here,
      run,
      shown,
    }: Record<"drawn" | "flash" | "here" | "run" | "shown", number>) => {
      for (const { shown: value } of paints) {
        value.value = shown * here
      }

      for (const tube of tubes) {
        tube.drawn.value = drawn
        tube.power.value = here
        tube.run.value = run / 11
      }

      lamps.power.value = here * flash
      layWheels(rims, run / 0.9)
    },
  }
}

// Two flashes of the headlights say goodbye.
const flashAt = (at: number) => {
  const beat = seg(at, OUTRO, OUTRO + 440) * 2

  return beat > 0 && beat < 2 ? Number(beat % 1 > 0.45) : 1
}

const drawnAt = (at: number) =>
  at < OUTRO ? seg(at, ...DRAW) : 1 - seg(at, ...ERASE)

const createScene = (room: Room) => {
  const group = new Group()
  const road = createRoad()
  const car = createCar()
  const light = createNeon(sparkLines(), { order: 9, tail: 0.35 })
  const frame = createNeon(frameLines(), { order: 3 })
  const driver = createDriver(room)

  group.matrixAutoUpdate = false
  group.matrix.copy(DRAWING)
  group.add(...road.meshes, frame.mesh, car.group, light.mesh)
  group.visible = false
  room.group.add(group)

  return { car, driver, frame, group, light, road }
}

export const createDrive = (room: Room) => {
  let scene: ReturnType<typeof createScene> | undefined

  return {
    figure: WHEEL,
    mood: (at) => {
      const back = 1 - smooth(seg(at, 12_850, MS))
      const on = smooth(seg(at, 0, 1500)) * back

      return {
        away: on,
        keys: smooth(seg(at, 900, 3000)) * back,
        near: on,
        night: on,
      }
    },
    ms: MS,
    outroAt: OUTRO,
    pose: ({ at, here, time }) => {
      scene ??= createScene(room)

      const { car, driver, frame, group, light, road } = scene
      const out = 1 - smooth(seg(at, 12_650, 13_250))
      const drawn = drawnAt(at)
      const flash = flashAt(at)
      const run = time * SPEED
      const sway = swayAt(time, smooth(seg(at, 3000, 4500)) * out)
      const beams = smooth(seg(at, 3600, 4000)) * flash * Number(drawn > 0.95)

      group.visible = true
      road.pose({
        beams,
        bend: steerAt(time - 0.4) * 0.006,
        car: smooth(seg(drawn, 0.3, 1)),
        run,
        shown: smooth(seg(at, 900, 1900)) * out * here,
      })
      car.group.position.set(sway.x, sway.y, 0)
      car.group.rotation.z = sway.lean
      car.pose({
        drawn,
        flash,
        here,
        run,
        shown:
          smooth(seg(at, 1500, 2500)) * (1 - smooth(seg(at, 12_600, 13_100))),
      })
      light.drawn.value = seg(at, 250, 1950)
      frame.drawn.value =
        at < OUTRO ? seg(at, 250, 1950) : 1 - seg(at, 12_750, 13_450)
      frame.power.value = here
      frame.run.value = run / 11
      light.power.value = here * Number(at < OUTRO)
      driver.pose({ at, here, time }, sway)
    },
    readyAt: READY,
    rest: () => {
      scene?.driver.rest()

      if (scene) {
        scene.group.visible = false
      }
    },
    shot: [LOOKED_AT.x, LOOKED_AT.y, LOOKED_AT.z, 5.3, 45, RISE],
    stillAt: 7000,
  } satisfies Act
}
