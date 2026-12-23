import type { Leg } from "./journey"
import type { Shot } from "./stops"
import type { PerspectiveCamera } from "three"

import { mix, seg, smooth } from "./journey"
import { STOPS } from "./stops"

const DEGREE = Math.PI / 180

interface Look {
  height: number
  // A shot of its own, and how far the camera has gone to it.
  detour?: { shot?: Shot; way: number }
  leg: Leg
  lean: { x: number; y: number }
  narrow: boolean
  width: number
}

export const point = (
  camera: PerspectiveCamera,
  { detour, height, leg, lean, narrow, width }: Look
) => {
  const a = STOPS[leg.from]?.rest
  const b = STOPS[leg.to]?.rest

  if (!a || !b) {
    return
  }

  const way = smooth(seg(leg.way, 0.14, 0.92))

  const on = (i: 0 | 1 | 2 | 3 | 4 | 5) => {
    const planned = mix(a[i], b[i], way)

    return mix(planned, detour?.shot?.[i] ?? planned, detour?.way ?? 0)
  }

  const x = on(0)
  const y = on(1)
  const z = on(2)
  const tall = on(3)
  const turn = (on(4) + lean.x * 11) * DEGREE
  const rise = (on(5) + lean.y * 5) * DEGREE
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
