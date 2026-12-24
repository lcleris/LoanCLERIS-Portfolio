import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"

import {
  BoxGeometry,
  ConeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  Vector3,
} from "three"

import {
  barX,
  createChartKeys,
  heightOf,
  HITS_AT,
  landsAt,
  LAUNCH_AT,
} from "./chart-keys"
import { land, mix, noise, seg, smooth } from "./journey"
import { BARS, FIGURES, swingOf } from "./keys"
import { squareAt } from "./overlay"
import { mixShots } from "./stops"

const MS = 12_200

// The arrow stands on the highest bar: what a visitor with less motion sees.
const STILL_AT = 2960
const OUTRO_AT = 10_900

const SUN = 0xff_c2_3c

const LOW: Shot = [0.05, 1.3, 0, 5.8, 43, 23]
const HIGH: Shot = [0.05, 1.85, 0, 6.1, 43, 20]

const MIDDLE = new Vector3(0.16, 0.8, 0.22)
const REACH = 0.8

const LAST = BARS.length - 1
const POPS_AT = 250
const SKY_Y = 7
const TOP_AT = 4400
const THROWN_MS = 800
const LEAVES_AT = 10_500

// Where the arrow comes to rest after its fall, in front of the bars.
const GROUND = new Vector3(0.1, 0, 0.82)

const SHEETS = 34
const SHEETS_MS = 4200

const CHAIR_TURNS = 3

const hop = (t: number) => 4 * t * (1 - t)

const createArrow = () => {
  const arrow = new Group()
  const gold = new MeshLambertMaterial({ color: SUN })
  const shaft = new Mesh(new BoxGeometry(0.12, 0.24, 0.12), gold)
  const head = new Mesh(new ConeGeometry(0.21, 0.24, 4, 1), gold)

  shaft.position.y = 0.12
  head.position.y = 0.36
  head.rotation.y = Math.PI / 4

  for (const part of [shaft, head]) {
    part.castShadow = true
    arrow.add(part)
  }

  // It hops up the bars as stairs, and each bar comes up to meet it.
  const climb = (at: number) => {
    let bar = 0

    while (bar < LAST && at > landsAt(bar + 1)) {
      bar += 1
    }

    const next = Math.min(LAST, bar + 1)
    const t = seg(at, landsAt(next) - 330, landsAt(next))
    const since = seg(at, landsAt(bar), landsAt(bar) + 260)
    const squash = bar === 0 && at < landsAt(0) ? 0 : hop(since) * 0.3

    arrow.position.set(
      mix(barX(bar), barX(next), t),
      mix(heightOf(bar, at), heightOf(next, at), t) + hop(t) * 0.55,
      0
    )
    arrow.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5)
    arrow.rotation.set(0, 0, 0)
  }

  // Out of the room, and head first onto the last bar.
  const fly = (at: number) => {
    const up = seg(at, LAUNCH_AT, TOP_AT)
    const down = seg(at, TOP_AT, HITS_AT)
    const top = heightOf(LAST, LAUNCH_AT)

    const y =
      at < TOP_AT
        ? Math.max(heightOf(LAST, at), mix(top, SKY_Y, 1 - (1 - up) ** 2))
        : mix(SKY_Y, heightOf(LAST, HITS_AT) + 0.46, down ** 2)

    arrow.position.set(barX(LAST), y, 0)
    arrow.rotation.set(0, 0, at < TOP_AT ? 0 : Math.PI)
    arrow.scale.set(0.9, 1.2, 0.9)
  }

  const rest = (at: number) => {
    const t = seg(at, HITS_AT, HITS_AT + THROWN_MS)
    const dizzy = 1 - seg(at, HITS_AT + THROWN_MS, 8300)
    const cheers = seg(at, 8400, 10_300)
    const jump = Math.abs(Math.sin(cheers * Math.PI * 5)) * 0.16

    arrow.position.set(
      mix(barX(LAST), GROUND.x, t),
      mix(heightOf(LAST, HITS_AT) + 0.46, GROUND.y, t * t) +
        hop(t) * 0.5 +
        jump,
      mix(0, GROUND.z, t)
    )
    arrow.rotation.set(
      Math.cos(at / 150) * dizzy * 0.22 * t,
      0,
      mix(Math.PI, Math.PI * 4, t) + Math.sin(at / 150) * dizzy * 0.22 * t
    )
    arrow.scale.setScalar(1)
  }

  return {
    arrow,
    pose: (at: number) => {
      if (at < LAUNCH_AT) {
        climb(at)
      } else if (at < HITS_AT) {
        fly(at)
      } else {
        rest(at)
      }

      const shown =
        land(seg(at, POPS_AT, POPS_AT + 350)) *
        (1 - smooth(seg(at, LEAVES_AT, LEAVES_AT + 300)))

      arrow.visible = shown > 0.01
      arrow.position.y += seg(at, LEAVES_AT, LEAVES_AT + 300) * 0.4
      arrow.scale.multiplyScalar(Math.max(0.001, shown))
    },
  }
}

// The transcripts of the room: the fall throws them up, and they come down as leaves.
const createSheets = () => {
  const sheets = new InstancedMesh(
    new BoxGeometry(0.2, 0.006, 0.27),
    new MeshLambertMaterial(),
    SHEETS
  )

  const one = new Object3D()

  sheets.frustumCulled = false
  sheets.castShadow = true

  return {
    pose: (at: number) => {
      sheets.visible = at > HITS_AT && at < HITS_AT + SHEETS_MS + 600

      for (let i = 0; i < SHEETS; i += 1) {
        const leaves = HITS_AT + 100 + noise(i, 81) * 500

        const t = seg(
          at,
          leaves,
          leaves + SHEETS_MS * (0.7 + noise(i, 82) * 0.3)
        )

        const up = 1 - (1 - seg(t, 0, 0.22)) ** 3
        const down = seg(t, 0.2, 1)
        const turn = noise(i, 83) * Math.PI * 2 + t * 2
        const reach = (0.3 + Math.sqrt(noise(i, 84)) * 1.25) * up
        const sway = Math.sin(at / 330 + i * 1.7)

        one.position.set(
          0.1 + Math.cos(turn) * reach + sway * 0.12 * down,
          mix(0.5, 1.9 + noise(i, 85) * 1.1, up) * (1 - down ** 1.4) + 0.04,
          0.1 + Math.sin(turn) * reach
        )
        one.rotation.set(sway * 0.7 * (1 - down), turn, sway * 0.5 * (1 - down))
        one.scale.setScalar(
          Math.max(0.0001, seg(t, 0, 0.06) * (1 - seg(t, 0.93, 1)))
        )
        one.updateMatrix()
        sheets.setMatrixAt(i, one.matrix)
      }

      sheets.instanceMatrix.needsUpdate = true
    },
    sheets,
  }
}

const createJumps = (room: Room) => {
  const chair = room.part("chair")
  const turned = chair?.rotation.y ?? 0

  const things = ["printer", "transcripts", "plant"].flatMap((name) => {
    const thing = room.part(name)

    return thing ? [{ thing, y: thing.position.y }] : []
  })

  return (at: number) => {
    const spin = 1 - (1 - seg(at, HITS_AT, HITS_AT + 3600)) ** 3

    if (chair) {
      chair.rotation.y = turned + (spin % 1) * CHAIR_TURNS * Math.PI * 2
    }

    for (const [i, { thing, y }] of things.entries()) {
      const jumps = HITS_AT + 60 + i * 90

      thing.position.y = y + hop(seg(at, jumps, jumps + 420)) * 0.2
    }
  }
}

// A press on the chart sends a golden arrow up its bars, and it does not stay up.
export const createChart = (room: Room) => {
  const { figure, set } = createChartKeys()
  const { arrow, pose: poseArrow } = createArrow()
  const { pose: poseSheets, sheets } = createSheets()
  const jump = createJumps(room)
  const bars = new Group()
  const added = new Group()
  const { at: middle } = FIGURES.chart
  let last = 0

  bars.add(arrow)
  added.add(bars, sheets)
  room.group.add(added)

  if (middle) {
    bars.position.copy(middle)
  }

  return {
    figure: {
      ...figure,
      live: (pose, i, time) => {
        // The arrow turns with the bars it stands on.
        bars.rotation.y = swingOf(FIGURES.chart, time)
        figure.live?.(pose, i, time)
      },
    },
    ms: MS,
    outroAt: OUTRO_AT,
    pose: ({ at, way }) => {
      last = at ?? last
      added.visible = way > 0
      set(last)
      jump(way > 0 ? last : 0)

      if (way > 0) {
        poseArrow(last)
        poseSheets(last)
      }
    },
    // The camera looks up with the arrow, and down with what falls.
    shotAt: (at) =>
      mixShots(
        LOW,
        HIGH,
        smooth(seg(at, 900, 2900)) * (1 - smooth(seg(at, HITS_AT, 6600)))
      ),
    stillAt: STILL_AT,
    target: (camera) => squareAt(MIDDLE, REACH, camera),
  } satisfies CutScene
}
