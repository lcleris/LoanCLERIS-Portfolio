import type { Object3D } from "three"

import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Mesh,
  Quaternion,
  Vector3,
} from "three"

import { createBlob } from "./blob"
import { mix } from "./journey"
import { step } from "./toys"

const LIFT = 0.32
const FLOOR = 0.038
const DISTANCE = 0.54
const DOWN = new Vector3(0, -1, 0)

// The five centres and eight subdivisions per span are the jeans in
// models/kit.py, loan(). Matching the rings keeps the sewn-in UV seams
// together and leaves the shirt alone where it overlaps the hips.
const trouserLeg = () => {
  const hip = new Vector3(0.11, 0.72, 0.05)
  const ankle = new Vector3(0.15, 0.14, -0.4)

  const curve = new CatmullRomCurve3(
    [
      hip,
      hip,
      new Vector3(0.13, 0.73, -0.22),
      new Vector3(0.145, 0.68, -0.38),
      new Vector3(0.15, 0.5, -0.4),
      ankle,
      ankle,
    ],
    false,
    "catmullrom"
  )

  const centres = Array.from({ length: 33 }, (_, i) =>
    curve.getPoint((i + 8) / 48)
  )

  return centres.map((centre, i) => {
    const before = centres[i - 1] ?? centre
    const after = centres[i + 1] ?? centre
    const tangent = after.clone().sub(before).normalize()
    const turn = new Quaternion().setFromUnitVectors(tangent, DOWN)
    const t = i / 32

    const at = new Vector3(
      mix(hip.x, 0.215, t),
      mix(hip.y, ankle.y - LIFT, t),
      mix(hip.z, 0, t) - Math.sin(t * Math.PI) * 0.065
    )

    return { at, centre, t, tangent, turn }
  })
}

const straighten = () => {
  const rings = trouserLeg()
  const offset = new Vector3()

  return (point: Vector3) => {
    const side = Math.sign(point.x)

    if (point.y < 0.135) {
      point.addScaledVector(DOWN, LIFT)
      point.x += side * 0.065
      point.z += 0.4

      return 1
    }

    if (point.y > 0.82 || Math.abs(point.x) > 0.24) {
      return 0
    }

    point.x *= side

    for (const { at, centre, t, tangent, turn } of rings) {
      offset.subVectors(point, centre)

      if (
        Math.abs(offset.length() - 0.083) + Math.abs(offset.dot(tangent)) <
        0.00015
      ) {
        point.copy(offset.applyQuaternion(turn)).add(at)
        point.x *= side

        return t
      }
    }

    point.x *= side

    return 0
  }
}

// Meshopt stores normalized coordinates. Work in the model's own units
// once, then let the GPU blend the standing pose with the seated one.
const isBodyMesh = (model: Object3D): model is Mesh =>
  model instanceof Mesh && model.geometry instanceof BufferGeometry

const standUp = (model: Mesh) => {
  const { geometry } = model
  const source = geometry.getAttribute("position")

  const offset = () =>
    new Float32BufferAttribute(new Float32Array(source.count * 3), 3)

  const standing = offset()
  const spread = offset()
  const width = offset()
  const bend = offset()
  const left = offset()
  const right = offset()
  const move = straighten()
  const point = new Vector3()
  model.updateMatrix()
  const inverse = model.matrix.clone().invert()

  for (let i = 0; i < source.count; i += 1) {
    point.fromBufferAttribute(source, i).applyMatrix4(model.matrix)
    const weight = move(point)
    const side = Math.sign(point.x)
    const foot = side > 0 ? right : left
    spread.setZ(i, (side * weight) / model.scale.z)
    width.setX(i, (side * weight) / model.scale.x)
    bend.setZ(i, -Math.sin(weight * Math.PI) / model.scale.z)
    foot.setY(i, weight / model.scale.y)
    point.applyMatrix4(inverse)
    standing.setXYZ(
      i,
      point.x - source.getX(i),
      point.y - source.getY(i),
      point.z - source.getZ(i)
    )
  }

  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [
    standing,
    spread,
    left,
    right,
    width,
    bend,
  ]
  model.updateMorphTargets()

  return model.morphTargetInfluences
}

export const createStance = (
  body: Object3D,
  model: Object3D,
  group: Object3D
) => {
  const weights = isBodyMesh(model) ? standUp(model) : undefined
  const shadow = weights ? createBlob(1, 0.65) : undefined

  if (shadow) {
    group.add(shadow)
  }

  const seat = body.position.clone()
  const turn = body.quaternion.clone()

  return (
    rise: number,
    stride: number,
    twist: number,
    lean: number,
    dip = 0
  ) => {
    // The hips follow the midpoint between the feet. One foot stays
    // planted as the other steps ahead, then the trailing foot catches up.
    const left = step(stride, 0, 0.5)
    const right = step(stride, 0.5, 1)

    if (weights) {
      weights[0] = rise
      // Counter-rotate the ankles around the hips so the lead foot stays
      // planted throughout a block. The knees take up the drop in height.
      const forward = ((left - right) * DISTANCE) / 2 - 0.15 * right
      const half = 0.215 + 0.035 * right
      const sine = Math.sin(twist)
      const cosine = Math.cos(twist)
      const offset = half * sine + forward * cosine
      const level = offset * Math.tan(lean)
      weights[1] = offset
      weights[2] = 0.38 * left * (1 - left) + dip - level
      weights[3] = 0.38 * right * (1 - right) + dip + level
      weights[4] = half * cosine - forward * sine - 0.215
      weights[5] = 1.3 * dip
    }

    body.position.copy(seat)
    body.quaternion.copy(turn)
    // As the torso pitches forward the toes are the lowest point of the shoes.
    const toe = 0.198 + 0.4 * (1 - rise)
    const pitch = Math.max(0.097 * Math.sin(lean), -Math.sin(lean) * toe)
    body.position.y +=
      LIFT * rise + (FLOOR - 0.015) * step(rise, 0, 0.2) + pitch - dip
    body.position.z -= 0.4 * rise + (DISTANCE * (left + right)) / 2
    body.rotateY(twist)
    body.rotateX(lean)

    if (shadow) {
      body.getWorldPosition(shadow.position)
      shadow.position.y = FLOOR + 0.003
      shadow.material.opacity = 0.45 * rise
      shadow.visible = rise > 0
    }
  }
}
