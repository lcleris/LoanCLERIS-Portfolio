import type { Act } from "./act"
import type { Object3D } from "three"

import {
  BufferGeometry,
  BoxGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  Vector3,
} from "three"

import { mix } from "./journey"
import { disc, enamel, joint, lit, oval, piece, step, tray } from "./toys"

const section = (y: number, width: number, valley: number) => {
  const bevel = Math.min(0.006, width / 3)
  const top = 0.146
  const ridge = Math.min(width / 2, 0.009)

  const points: [number, number][] = [
    [width - bevel, valley],
    [width, valley + bevel],
    [width, valley + 2 * bevel],
    [ridge, top],
    [-ridge, top],
    [-width, valley + 2 * bevel],
    [-width, valley + bevel],
    [bevel - width, valley],
  ]

  return points.map(([x, z]) => [x, y, z])
}

// Each point is a pair of folded plates. The ridge runs to the tip
// at full depth, while the two inside faces meet in the central valley.
const plate = (cap: boolean) => {
  const faces: number[] = []

  const seam = section(0.317, 0.031, 0.102)

  const rows = cap
    ? [seam, section(0.358, 0.007, 0.136)]
    : [section(0.103, 0.079, 0.009), section(0.159, 0.13, 0.002), seam]

  const sides = seam.length
  const last = (rows.length - 1) * sides

  for (let i = 0; i < sides; i += 1) {
    for (let row = 0; row < last; row += sides) {
      const a = row + i
      const b = row + ((i + 1) % sides)
      faces.push(a, a + sides, b + sides, a, b + sides, b)
    }

    if (i > 1) {
      faces.push(0, i - 1, i, last, last + i, last + i - 1)
    }
  }

  const mesh = new BufferGeometry()
  mesh.setAttribute(
    "position",
    new Float32BufferAttribute(
      rows.flatMap((row) => row.flat()),
      3
    )
  )
  mesh.setIndex(faces)
  const geometry = mesh.toNonIndexed()
  geometry.computeVertexNormals()

  return geometry
}

const shellOf = (parent: Object3D) => {
  const shell = joint(parent)
  const white = enamel(0xe2_e3_f8)
  const ink = enamel(0x2a_27_3c)
  const orange = enamel(0xff_79_2d)
  const wing = plate(false)
  const tip = plate(true)
  const stripe = new BoxGeometry(0.018, 0.209, 0.006)

  const wings = Array.from({ length: 4 }, (_, i) => {
    const pivot = joint(shell)
    pivot.rotation.z = (i * Math.PI) / 2
    const arm = joint(pivot)

    for (const side of [-1, 1]) {
      const fold = joint(arm)
      fold.scale.z = side
      piece(fold, wing, white)
      piece(fold, tip, i % 2 ? ink : orange)

      if (i % 2) {
        piece(fold, stripe, ink, 0, 0.222, 0.147)
      }
    }

    return arm
  })

  return { shell, wings }
}

export const createSpectre = (parent: Object3D, drawer: Object3D) => {
  const pull = tray(drawer)
  const ghost = joint(parent)
  const { shell, wings } = shellOf(ghost)
  const ink = enamel(0x29_26_40)
  const lens = lit(0x52_ed_ff)
  const gaze = joint(ghost, 0, 0, 0.08)
  oval(ghost, ink, 0, 0, 0, 0.135)
  disc(gaze, enamel(0x55_55_73), 0.105, 0.048, 0.039)
  disc(gaze, ink, 0.096, 0.023, 0.064)
  disc(gaze, lens, 0.074, 0.012, 0.081)

  for (const [size, paint, depth] of [
    [0.039, ink, 0.09],
    [0.022, lit(0xff_ff_ff), 0.094],
  ] as const) {
    piece(
      gaze,
      new CylinderGeometry(size, size, 0.005, 4),
      paint,
      0,
      0,
      depth
    ).rotation.x = Math.PI / 2
  }

  const drift = new Vector3()
  ghost.visible = false

  return {
    ms: 7250,
    pose: ({ at, here, returning = 0 }) => {
      const t = at / 1000
      const open = step(at, 0, 300) * (1 - step(returning, 0.7, 1))
      const out = step(at, 260, 1160) * (1 - step(returning, 0, 0.73))
      const angle = Math.sin(t * 0.83)
      const home = pull(open)
      drift.set(
        0.32 + angle * 1.12,
        1.99 + Math.sin(t * 1.85) * 0.24,
        0.57 + Math.cos(t * 0.83) * 0.37
      )
      ghost.visible = open > 0
      ghost.position.lerpVectors(home, drift, out)
      ghost.position.y += Math.sin(Math.PI * out) * 0.34
      ghost.scale.setScalar(mix(0.24, 0.8, out) * here)
      ghost.rotation.set(
        mix(-1.57, -0.15 + 0.09 * Math.sin(t * 2), out),
        out * (0.37 + 0.19 * Math.cos(t * 0.83)),
        angle * 0.06,
        "YXZ"
      )
      const scan = step(at % 6200, 3600, 4450) - step(at % 6200, 4800, 5950)
      shell.rotation.z =
        out * (0.055 * Math.sin(t * 1.8) + (scan * Math.PI) / 4)

      for (const wing of wings) {
        wing.position.y = out * (0.004 + 0.004 * Math.sin(t * 3) + 0.024 * scan)
        wing.rotation.y = out * (0.035 * Math.sin(t * 1.4) + scan * 0.86)
      }

      gaze.rotation.y = 0.12 + 0.08 * Math.cos(t * 2.3)
      gaze.rotation.x = -0.09
    },
    recall: { ms: 1050, target: ghost },
    rest: () => {
      ghost.visible = false
      pull(0)
    },
    stillAt: 2500,
  } satisfies Act
}
