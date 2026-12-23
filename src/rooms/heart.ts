import type { CutScene } from "./cut-scene"
import type { Pose } from "./keys"
import type { Room } from "./room"
import type { Shot } from "./stops"

import {
  Color,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
} from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"
import { squareAt } from "./overlay"
import { mixShots } from "./stops"

const MS = 12_600

// The hearts fly and the room dances: what a visitor with less motion sees.
const STILL_AT = 7400
const OUTRO_AT = 11_000

const WIDE: Shot = [0.05, 1.25, 0, 5.3, 45, 23]
const CLOSE: Shot = [0.08, 1.05, 0.25, 4.3, 45, 20]

const SWELLS_AT = 4200
const BURSTS_AT = 4900
const OUT_MS = 1300
const BACK_AT = 9300
const BACK_MS = 1000
const WHOLE_AT = 10_900

const MIDDLE = new Vector3(0.08, 0.87, 0.42)
const REACH = 0.78

const COLOURS = [0xf2_56_8c, 0xff_6b_57, 0xff_8f_b4, 0xf7_f2_f6]

// Two knocks, the second one softer.
const knock = (beats: number) => {
  const at = beats % 1

  return (
    Math.sin(seg(at, 0, 0.28) * Math.PI) +
    Math.sin(seg(at, 0.32, 0.6) * Math.PI) * 0.5
  )
}

// From one beat a second to more than four.
const beatsAt = (at: number) => {
  const seconds = at / 1000

  return seconds * (1.1 + seconds * 0.37)
}

// How much bigger the heart is than at rest.
const swellAt = (at: number) => {
  const strength = 0.05 + seg(at, 0, SWELLS_AT) * 0.12
  const calm = 1 - seg(at, SWELLS_AT, SWELLS_AT + 200)
  const last = seg(at, WHOLE_AT, WHOLE_AT + 700)

  return (
    knock(beatsAt(at)) * strength * calm * seg(at, 0, 200) +
    smooth(seg(at, SWELLS_AT, BURSTS_AT)) * 0.4 * Number(at < BURSTS_AT) +
    Math.sin(last * Math.PI * 2.5) * (1 - last) * 0.16
  )
}

const dancesAt = (at: number) =>
  smooth(seg(at, 5400, 6100)) * (1 - smooth(seg(at, 9000, 9700)))

// A ball with its two sides pulled up: a point below, and a dip above.
const smallHeart = () => {
  const ball = new SphereGeometry(0.5, 24, 16)
  const points = ball.getAttribute("position")

  for (let i = 0; i < points.count; i += 1) {
    const x = points.getX(i)
    const side = Math.abs(x) * 2

    points.setXYZ(
      i,
      x * 1.12,
      points.getY(i) * 1.02 + side * (1.35 - side * 0.55) * 0.42 - 0.16,
      points.getZ(i) * (0.62 - side * 0.12)
    )
  }

  ball.computeVertexNormals()

  return ball
}

// Where a small heart flies: a slow round in the room, up and down as a balloon.
const flightOf = (i: number, at: number, out: Vector3) => {
  const turn =
    noise(i, 61) * Math.PI * 2 + (at / 4200) * (noise(i, 62) > 0.5 ? 1 : -0.7)

  const reach = 0.35 + Math.sqrt(noise(i, 63)) * 1.2

  return out.set(
    Math.cos(turn) * reach,
    0.75 + noise(i, 64) * 1.9 + Math.sin(at / 520 + i) * 0.09,
    0.1 + Math.sin(turn) * reach
  )
}

const createHearts = () => {
  const hearts = new InstancedMesh(
    smallHeart(),
    new MeshLambertMaterial(),
    KEYS
  )

  const one = new Object3D()
  const flight = new Vector3()
  let at = 0

  for (let i = 0; i < KEYS; i += 1) {
    hearts.setColorAt(i, new Color(COLOURS[i % COLOURS.length]))
  }

  hearts.frustumCulled = false
  hearts.castShadow = true

  const live = (pose: Pose, i: number, time: number) => {
    poseKey(FIGURES.heart, i, time, false, pose)

    const out = 1 - (1 - seg(at, BURSTS_AT, BURSTS_AT + OUT_MS)) ** 3
    const leaves = BACK_AT + noise(i, 65) * 600
    const back = smooth(seg(at, leaves, leaves + BACK_MS))
    const swell = 1 + swellAt(at)

    pose.place.sub(MIDDLE).multiplyScalar(swell).add(MIDDLE)
    pose.size.multiplyScalar(swell)
    one.position.lerpVectors(
      pose.place,
      flightOf(i, at, flight),
      out * (1 - back)
    )
    one.rotation.set(
      0,
      Math.PI / 4 + Math.sin(at / 430 + i * 2) * 0.6 + (1 - out) * 5,
      Math.sin(at / 610 + i) * 0.25
    )

    // A key leaves its place to a heart, and takes it again when the heart is home.
    const home = seg(back, 0.85, 1)
    const small = seg(at, BURSTS_AT, BURSTS_AT + 120) * (1 - home)

    one.scale.setScalar(
      Math.max(0.0001, mix(0.14, 0.15 + noise(i, 66) * 0.14, out) * small)
    )
    one.updateMatrix()
    hearts.setMatrixAt(i, one.matrix)
    hearts.instanceMatrix.needsUpdate = true
    pose.size.multiplyScalar(Math.max(0.0001, 1 - small))
  }

  return {
    figure: { live, poses: Array.from({ length: KEYS }, () => makePose()) },
    hearts,
    set: (now: number) => {
      at = now
    },
  }
}

interface Dancer {
  hop: number
  // The slippers take the beat that the walker leaves.
  late: number
  name: string
  turn: number
}

const DANCERS: readonly Dancer[] = [
  { hop: 0.2, late: 0, name: "walker", turn: 0.45 },
  { hop: 0.17, late: 0.5, name: "slippers", turn: 0.7 },
  { hop: 0.13, late: 0, name: "bag", turn: 0.3 },
  { hop: 0.07, late: 0.5, name: "armchair", turn: 0.12 },
  { hop: 0.06, late: 0, name: "tablet", turn: 0.2 },
  { hop: 0.04, late: 0.5, name: "plant", turn: 0.35 },
]

const createDance = (room: Room) => {
  const dancers = DANCERS.flatMap((dancer) => {
    const thing = room.part(dancer.name)

    return thing
      ? [{ ...dancer, thing, turned: thing.rotation.y, y: thing.position.y }]
      : []
  })

  return (at: number) => {
    const share = dancesAt(at)

    // Before the burst, each knock of the heart makes the room jump a little.
    const jolt =
      knock(beatsAt(at)) * seg(at, 1200, SWELLS_AT) * Number(at < SWELLS_AT)

    for (const { hop, late, thing, turn, turned, y } of dancers) {
      const beat = (at / 520 + late) * Math.PI

      thing.position.y =
        y + Math.abs(Math.sin(beat)) * hop * share + jolt * hop * 0.25
      thing.rotation.y = turned + Math.sin(beat) * turn * share
    }
  }
}

// A press on the heart makes it beat faster and faster, until it bursts into small ones.
export const createHeart = (room: Room) => {
  const { figure, hearts, set } = createHearts()
  const dance = createDance(room)
  let last = 0

  room.group.add(hearts)

  return {
    figure,
    ms: MS,
    outroAt: OUTRO_AT,
    pose: ({ at, way }) => {
      last = at ?? last
      hearts.visible = way > 0 && last > BURSTS_AT
      set(last)
      dance(way > 0 ? last : 0)
    },
    // The camera comes to the heart, and goes back as it bursts.
    shotAt: (at) =>
      mixShots(
        WIDE,
        CLOSE,
        smooth(seg(at, 300, 3600)) *
          (1 - land(seg(at, BURSTS_AT, BURSTS_AT + 700)))
      ),
    stillAt: STILL_AT,
    target: (camera) => squareAt(MIDDLE, REACH, camera),
  } satisfies CutScene
}
