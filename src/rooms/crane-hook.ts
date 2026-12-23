import type { BufferGeometry, Object3D } from "three"

import { CylinderGeometry, Group, Mesh, MeshLambertMaterial } from "three"

const LOAD_BELOW = 0.2

export const lower = (hook: Object3D, length: number) => {
  const [cable, block, load] = hook.children

  cable?.scale.setY(length)
  cable?.position.setY(-length / 2)
  block?.position.setY(-length)
  load?.position.setY(-length - LOAD_BELOW)
}

// What hangs from the arm of the crane: a cable, a block and the pink load.
export const createHook = (key: BufferGeometry) => {
  const hook = new Group()
  const dark = new MeshLambertMaterial({ color: 0x2a_24_38 })
  const cable = new Mesh(new CylinderGeometry(0.008, 0.008, 1, 6), dark)
  const block = new Mesh(key, dark)
  const load = new Mesh(key, new MeshLambertMaterial({ color: 0xf2_56_8c }))

  block.scale.setScalar(0.13)
  load.scale.setScalar(0.2)
  load.castShadow = true
  hook.name = "hook"
  hook.position.set(2.2, -0.08, 0)
  hook.add(cable, block, load)
  lower(hook, 0.95)

  return hook
}

export const lengthOf = (hook: Object3D) => -(hook.children[1]?.position.y ?? 0)
