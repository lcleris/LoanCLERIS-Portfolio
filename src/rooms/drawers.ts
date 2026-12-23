import type { Act } from "./act"
import type { View } from "./overlay"
import type { Desk } from "./secrets"
import type { Object3D, PerspectiveCamera } from "three"

import { BufferGeometry, Group, Material, Mesh, Vector3 } from "three"

import { createMudkip } from "./mudkip"
import { createSaber } from "./saber"
import { createSpectre } from "./spectre"

const DRAWERS = {
  "drawer-1": createSpectre,
  "drawer-2": createSaber,
  "drawer-3": createMudkip,
}

export type Drawer = keyof typeof DRAWERS

// Only the fronts are exposed. Projecting the deep trays would put all three
// buttons over the same part of the cabinet.
export const frontOf = (
  item: Object3D,
  camera: PerspectiveCamera,
  view: View
) => {
  item.updateWorldMatrix(true, false)

  // Extend along the shared sloping edges. Expanding vertically would
  // steal taps from the next handle on a phone.
  const projected = (x: number, y: number) =>
    new Vector3(x, y, 0.513).applyMatrix4(item.matrixWorld).project(camera)

  const left = projected(-0.37, 0.234)
  const right = projected(0.37, 0.234)
  const bottom = projected(0.37, -0.006)
  const width = (Math.abs(right.x - left.x) * view.width) / 2
  const rise = (Math.abs(right.y - left.y) * view.height) / 2
  const height = (Math.abs(bottom.y - right.y) * view.height) / 2

  const reach =
    0.37 *
    Math.min(2.4, Math.max(1, 44 / width, (44 - height) / Math.max(1, rise)))

  return [-reach, reach].flatMap((x) =>
    [-0.006, 0.234].map((y) =>
      new Vector3(x, y, 0.513).applyMatrix4(item.matrixWorld)
    )
  )
}

export const createDrawers = (part: Desk["part"]) => {
  const toys = new Group()
  const acts = new Map<Drawer, Act>()

  return {
    group: toys,
    open: (name: Drawer) => {
      const known = acts.get(name)

      if (known) {
        return known
      }

      const act: Act = DRAWERS[name](toys, part(name), part)
      acts.set(name, act)

      return act
    },
    stop: () => {
      toys.traverse((item) => {
        if (item instanceof Mesh) {
          if (item.geometry instanceof BufferGeometry) {
            item.geometry.dispose()
          }

          if (item.material instanceof Material) {
            item.material.dispose()
          }
        }
      })
      toys.removeFromParent()
    },
  }
}
