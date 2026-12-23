import type { Leg } from "./journey"
import type { PerspectiveCamera } from "three"

import { mix, seg, smooth } from "./journey"
import { STOPS } from "./stops"

const DEGREE = Math.PI / 180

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
  const a = STOPS[leg.from]?.rest
  const b = STOPS[leg.to]?.rest

  if (!a || !b) {
    return
  }

  // Straight from one rest to the next: the room changes, the camera comes no closer.
  const way = smooth(seg(leg.way, 0.14, 0.92))
  const x = mix(a[0], b[0], way)
  const y = mix(a[1], b[1], way)
  const z = mix(a[2], b[2], way)
  const tall = mix(a[3], b[3], way)
  const turn = (mix(a[4], b[4], way) + lean.x * 11) * DEGREE
  const rise = (mix(a[5], b[5], way) + lean.y * 5) * DEGREE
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
