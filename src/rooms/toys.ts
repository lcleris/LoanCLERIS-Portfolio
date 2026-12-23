import type { BufferGeometry, Material, Object3D } from "three"

import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhongMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import { seg, smooth } from "./journey"

export const step = (at: number, from: number, to: number) =>
  smooth(seg(at, from, to))

export const enamel = (color: number) =>
  new MeshPhongMaterial({ color, shininess: 28, specular: 0x22_1f_32 })

export const lit = (color: number) => new MeshBasicMaterial({ color })

export const joint = (parent: Object3D, x = 0, y = 0, z = 0) => {
  const part = new Group()
  parent.add(part)
  part.position.set(x, y, z)

  return part
}

export const piece = (
  parent: Object3D,
  geometry: BufferGeometry,
  paint: Material,
  x = 0,
  y = 0,
  z = 0
) => {
  const mesh = new Mesh(geometry, paint)
  parent.add(mesh)
  mesh.position.set(x, y, z)

  return mesh
}

export const oval = (
  parent: Object3D,
  paint: Material,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry = rx,
  rz = rx
) => {
  const mesh = piece(parent, new SphereGeometry(1, 24, 16), paint, x, y, z)
  mesh.scale.set(rx, ry, rz)

  return mesh
}

// A round fitting, facing out along the local Z axis.
export const disc = (
  parent: Object3D,
  paint: Material,
  radius: number,
  depth: number,
  z: number
) => {
  const mesh = piece(
    parent,
    new CylinderGeometry(radius, radius, depth, 32),
    paint,
    0,
    0,
    z
  )

  mesh.rotation.x = Math.PI / 2

  return mesh
}

export const tray = (drawer: Object3D) => {
  const home = drawer.position.z
  const centre = new Vector3()

  return (open: number) => {
    drawer.position.z = home + open * 0.68

    return drawer.localToWorld(centre.set(0, 0.13, 0.17))
  }
}
