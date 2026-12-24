import type { Object3D, PerspectiveCamera } from "three"

import { Box3, BufferGeometry, Mesh, Vector3 } from "three"

export interface View {
  height: number
  narrow: boolean
  width: number
}

type Point = readonly [number, number]

// The outline of the points as seen, without which the boxes of two tilted things overlap.
export const outlineOf = (points: readonly Point[]) => {
  const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1])

  const side = (way: readonly Point[]) => {
    const line: Point[] = []

    for (const point of way) {
      while (line.length > 1) {
        const [a, b] = line.slice(-2)

        if (
          a &&
          b &&
          (b[0] - a[0]) * (point[1] - a[1]) > (b[1] - a[1]) * (point[0] - a[0])
        ) {
          break
        }

        line.pop()
      }

      line.push(point)
    }

    return line.slice(0, -1)
  }

  return [...side(sorted), ...side(sorted.toReversed())]
}

export const layOver = (
  button: HTMLElement,
  points: readonly Vector3[],
  camera: PerspectiveCamera,
  { height, width }: View
) => {
  const seen = points.map((point) => point.project(camera))
  const xs = seen.map(({ x }) => ((x + 1) / 2) * width)
  const ys = seen.map(({ y }) => ((1 - y) / 2) * height)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  const depth = seen.reduce((sum, { z }) => sum + z, 0) / seen.length

  const outline = outlineOf(
    xs.map((x, i) => [x - left, (ys[i] ?? top) - top] as const)
  )

  button.style.setProperty(
    "--outline",
    `polygon(${outline.map(([x, y]) => `${x}px ${y}px`).join(",")})`
  )

  Object.assign(button.style, {
    height: `${Math.max(...ys) - top}px`,
    transform: `translate(${left}px, ${top}px)`,
    width: `${Math.max(...xs) - left}px`,
    // The nearest is on top, as in the scene.
    zIndex: String(Math.round((1 - depth) * 1e5)),
  })
}

export const cornersOf = (item: Object3D) => {
  const corners: Vector3[] = []
  const box = new Box3()

  item.updateWorldMatrix(true, true)
  item.traverse((part) => {
    const { geometry }: { geometry?: unknown } =
      part instanceof Mesh ? part : {}

    if (geometry instanceof BufferGeometry) {
      const { matrixWorld } = part

      if (!geometry.boundingBox) {
        geometry.computeBoundingBox()
      }

      box.copy(geometry.boundingBox ?? box.makeEmpty())

      for (const x of [box.min.x, box.max.x]) {
        for (const y of [box.min.y, box.max.y]) {
          for (const z of [box.min.z, box.max.z]) {
            corners.push(new Vector3(x, y, z).applyMatrix4(matrixWorld))
          }
        }
      }
    }
  })

  return corners
}

// A square that faces the camera, with room for a finger around a small thing.
export const squareAt = (
  middle: Vector3,
  half: number,
  camera: PerspectiveCamera
) => {
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
  const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1)

  return [-half, half].flatMap((x) =>
    [-half, half].map((y) =>
      middle.clone().addScaledVector(right, x).addScaledVector(up, y)
    )
  )
}
