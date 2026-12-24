import type { Leg } from "./journey"
import type { Figure } from "./keys"
import type { Color } from "three"

import {
  BoxGeometry,
  CircleGeometry,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  ShadowMaterial,
  Vector3,
} from "three"

import { clamp, land, mix, noise, roomChange, seg, smooth } from "./journey"
import { copyPose, KEYS, makePose, poseKey, FIGURES } from "./keys"
import { STOPS, turnsRoom } from "./stops"

const TAU = Math.PI * 2

export const keycap = () => {
  const geometry = new BoxGeometry(1, 1, 1, 6, 6, 6)
  const normal = geometry.getAttribute("normal")
  const position = geometry.getAttribute("position")
  const round = 0.16
  const point = new Vector3()
  const core = new Vector3()

  for (let i = 0; i < position.count; i += 1) {
    point.fromBufferAttribute(position, i)
    core.copy(point).clampScalar(round - 0.5, 0.5 - round)
    point.sub(core).normalize()
    normal.setXYZ(i, point.x, point.y, point.z)
    point.multiplyScalar(round).add(core)

    const taper = 1 - 0.13 * (point.y + 0.5)

    position.setXYZ(i, point.x * taper, point.y, point.z * taper)
  }

  return geometry
}

const scratch = {
  from: makePose(),
  high: new Vector3(),
  matrix: new Matrix4(),
  spin: new Quaternion(),
  to: makePose(),
  tumble: new Euler(),
}

const fly = (i: number, w: number, far: boolean, swirl: number) => {
  const { from, high, spin, to, tumble } = scratch
  const own = noise(i, 9)
  const height = Math.sin(w * Math.PI)

  from.place.lerp(to.place, w)

  if (far) {
    const angle = own * TAU + w * swirl
    const reach = 1.5 + noise(i, 11) * 1.5

    high.set(
      Math.cos(angle) * reach,
      1 + noise(i, 12) * 2.3,
      Math.sin(angle) * reach
    )
    from.place.lerp(high, smooth(clamp(height * 1.25)) * 0.92)
  } else {
    high.set(
      Math.cos(own * TAU) * 0.75,
      0.35 + noise(i, 12) * 0.5,
      Math.sin(own * TAU) * 0.75
    )
    from.place.addScaledVector(high, height)
  }

  tumble.set(
    height * 5 * (own - 0.5),
    height * 6 * (noise(i, 13) - 0.5),
    height * 4 * (own - 0.3)
  )
  from.turn.slerp(to.turn, w).multiply(spin.setFromEuler(tumble))
  from.size.lerp(to.size, w)
  from.colour.lerp(to.colour, w)

  if (far) {
    from.size.set(
      Math.max(from.size.x, mix(from.size.x, 0.15, height)),
      Math.max(from.size.y, mix(from.size.y, 0.15, height)),
      Math.max(from.size.z, mix(from.size.z, 0.15, height))
    )
  }
}

const progressOf = (i: number, way: number, far: boolean) => {
  const own = noise(i, 9)

  return far
    ? smooth(seg(roomChange(way).change, 0.08 + own * 0.2, 0.66 + own * 0.3))
    : smooth(seg(seg(way, 0.16, 0.9), own * 0.42, 0.58 + own * 0.42))
}

const figureAt = (stop: number) => {
  const figure: Figure = FIGURES[STOPS[stop]?.figure ?? "keyboard"]

  return figure
}

interface Detour {
  figure?: Figure
  way: number
}

const takeDetour = (
  i: number,
  { figure, way }: Detour,
  time: number,
  still: boolean
) => {
  if (!figure || way <= 0) {
    return
  }

  const own = noise(i, 9)

  poseKey(figure, i, time, still, scratch.to)

  fly(i, smooth(seg(way, own * 0.4, 0.6 + own * 0.4)), false, 0)
}

interface Moving {
  born: number
  // A figure that is not of the journey, and how far the keys have gone to it.
  detour?: Detour
  leg: Leg
  still: boolean
  time: number
}

export const createKeys = () => {
  const cap = keycap()
  const material = new MeshLambertMaterial()
  const mesh = new InstancedMesh(cap, material, KEYS)
  const shade = new ShadowMaterial({ color: 0x3a_1f_55, opacity: 0.3 })
  const ground = new Mesh(new CircleGeometry(1, 56), shade)
  const group = new Group()

  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.frustumCulled = false
  mesh.instanceColor = new InstancedBufferAttribute(
    new Float32Array(KEYS * 3),
    3
  )
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  ground.renderOrder = 3
  group.add(mesh, ground)

  const castOn = ({ at, shadow }: Figure, travelling: boolean) => {
    ground.visible = travelling || shadow !== undefined

    if (travelling || !shadow) {
      ground.position.set(0, 0.02, 0)
      ground.scale.setScalar(2)
    } else {
      ground.position.set(at?.x ?? 0, shadow.y, at?.z ?? 0)
      ground.scale.setScalar(shadow.radius)
    }
  }

  const draw = ({ born, detour, leg, still, time }: Moving) => {
    const a = figureAt(leg.from)
    const b = figureAt(leg.to)
    const far = STOPS[leg.from]?.room !== STOPS[leg.to]?.room
    const swirl = turnsRoom(leg) ? 5.2 : 0

    for (let i = 0; i < KEYS; i += 1) {
      const w = leg.way > 0 ? progressOf(i, leg.way, far) : 0
      const own = noise(i, 9)

      poseKey(a, i, time, still, scratch.from)

      if (w >= 1) {
        poseKey(b, i, time, still, scratch.to)
        copyPose(scratch.from, scratch.to)
      } else if (w > 0) {
        poseKey(b, i, time, still, scratch.to)
        fly(i, w, far, swirl)
      }

      if (detour) {
        takeDetour(i, detour, time, still)
      }

      const { colour, place, size, turn } = scratch.from

      size.multiplyScalar(
        Math.max(0.0001, land(seg(born, 0.72 + own * 0.14, 0.86 + own * 0.14)))
      )
      mesh.setMatrixAt(i, scratch.matrix.compose(place, turn, size))
      mesh.setColorAt(i, colour)
    }

    mesh.instanceMatrix.needsUpdate = true

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true
    }

    castOn(leg.way < 0.5 ? a : b, far && leg.way > 0.18 && leg.way < 0.9)
  }

  return {
    cap,
    draw,
    group,
    tint: (tint: Color) => {
      material.color.copy(tint)
    },
  }
}
