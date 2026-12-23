import type { Leg } from "./journey"
import type { Shot } from "./stops"
import type { PerspectiveCamera } from "three"

import { mix, seg, smooth } from "./journey"
import { STOPS, WIDE } from "./stops"

const DEGREE = Math.PI / 180

const shotsOf = ({ from, to }: Leg) => {
  const a = STOPS[from]
  const b = STOPS[to]
  const shots: (readonly [number, Shot])[] = []

  if (!a || !b) {
    return shots
  }

  if (a.room === b.room) {
    shots.push([0.14, a.rest], [0.92, b.rest])

    return shots
  }

  shots.push([0.1, a.rest])

  if (a.leave) {
    shots.push([0.3, a.leave])
  }

  shots.push([0.54, WIDE])

  if (b.arrive) {
    shots.push([0.82, b.arrive])
  }

  shots.push([1, b.rest])

  return shots
}

const valueAt = (
  shots: readonly (readonly [number, Shot])[],
  way: number,
  index: 0 | 1 | 2 | 3 | 4 | 5
) => {
  const after = shots.findIndex(([at]) => at > way)
  const next = shots[after]
  const last = shots[after === -1 ? shots.length - 1 : after - 1]

  if (!last) {
    return next?.[1][index] ?? 0
  }

  return next
    ? mix(last[1][index], next[1][index], smooth(seg(way, last[0], next[0])))
    : last[1][index]
}

interface Look {
  height: number
  leg: Leg
  lean: { x: number; y: number }
  narrow: boolean
  width: number
}

export const point = (
  camera: PerspectiveCamera,
  { height, leg, lean, narrow, width }: Look
) => {
  const shots = shotsOf(leg)
  const x = valueAt(shots, leg.way, 0)
  const y = valueAt(shots, leg.way, 1)
  const z = valueAt(shots, leg.way, 2)
  const tall = valueAt(shots, leg.way, 3)
  const turn = (valueAt(shots, leg.way, 4) + lean.x * 11) * DEGREE
  const rise = (valueAt(shots, leg.way, 5) + lean.y * 5) * DEGREE
  const aspect = width / height

  const view =
    tall *
    (narrow ? Math.max(1.42, 0.98 / aspect) : Math.max(1.06, 1.68 / aspect))

  const far = view / 2 / Math.tan((camera.fov * DEGREE) / 2)

  camera.position.set(
    x + Math.sin(turn) * Math.cos(rise) * far,
    y + Math.sin(rise) * far,
    z + Math.cos(turn) * Math.cos(rise) * far
  )
  camera.lookAt(x, y, z)

  if (narrow) {
    camera.setViewOffset(width, height, 0, height * 0.19, width, height)
  } else {
    camera.setViewOffset(width, height, -width * 0.2, 0, width, height)
  }
}
