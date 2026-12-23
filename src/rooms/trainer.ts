import type { shotAt } from "./fencing"
import type { Object3D } from "three"

import { CylinderGeometry, SphereGeometry, Vector3 } from "three"

import { HIT, SLICE } from "./fencing"
import { mix, seg } from "./journey"
import { disc, enamel, joint, lit, oval, piece, step } from "./toys"

const RADIUS = 0.287
const HALF = Math.PI / 2

const shellOf = (parent: Object3D) => {
  const pearl = enamel(0xe4_e3_f8)
  const rim = enamel(0x9c_9b_bb)
  const ink = enamel(0x35_34_4d)
  const hot = lit(0xff_7b_38)
  const core = lit(0xff_f4_bc)

  const halves = [-1, 1].map((side) => {
    const half = joint(parent)
    piece(
      half,
      new SphereGeometry(
        RADIUS,
        40,
        20,
        0,
        Math.PI * 2,
        side > 0 ? 0 : HALF,
        HALF
      ),
      pearl,
      0,
      side * 0.004
    )

    for (const [radius, paint, depth] of [
      [RADIUS, rim, 0],
      [0.265, hot, 0.005],
      [0.23, ink, 0.008],
      [0.13, hot, 0.01],
      [0.09, core, 0.012],
    ] as const) {
      piece(
        half,
        new CylinderGeometry(radius, radius, 0.01, 40),
        paint,
        0,
        -side * depth
      )
    }

    const pole = joint(half)
    pole.rotation.x = -side * HALF
    disc(pole, ink, 0.061, 0.022, RADIUS)

    for (let i = 0; i < 5; i += 1) {
      const socket = joint(half)
      socket.rotation.set(-side * 0.58, 0.62 + i * Math.PI * 0.4, 0, "YXZ")
      disc(socket, rim, 0.079, 0.021, 0.283)
      disc(socket, ink, 0.041, 0.027, 0.288)
      disc(socket, pearl, 0.021, 0.009, 0.301)
    }

    return { half, side }
  })

  const nozzle = joint(parent)
  disc(nozzle, ink, 0.107, 0.058, 0.283)
  disc(nozzle, enamel(0x16_15_26), 0.081, 0.015, 0.317)
  const light = disc(nozzle, core, 0.027, 0.013, 0.328)

  return (split: number, charge: number) => {
    nozzle.visible = split === 0
    light.scale.setScalar(1 + charge)

    for (const { half, side } of halves) {
      half.position.set(
        side * split * 0.22,
        side * split * 0.45 - split ** 3 * 0.51,
        0
      )
      half.rotation.set(-side * split * 0.89, side * split, side * split * 0.26)
    }
  }
}

export const createTrainer = (parent: Object3D) => {
  const remote = joint(parent)
  remote.name = "training-sphere"
  const shell = shellOf(remote)
  const start = new Vector3(1.42, 0.46, -0.65)
  const glide = new Vector3()

  return {
    aim: (target: Vector3, level: number) => {
      remote.lookAt(target)
      remote.rotation.reorder("YXZ")
      remote.rotation.x *= 1 - level
      remote.rotation.y = mix(remote.rotation.y, -0.74, level)
    },
    fire: (at: number, impact: number) => {
      const delta = at - impact
      const charge = step(delta, -570, -390) * (1 - step(delta, -390, -230))
      shell(step(at, SLICE, 10_460), impact === SLICE ? 0 : charge)
    },
    place: (at: number, cut: Vector3) => {
      const approach = step(at, 610, 1750)
      const lunge = step(at, 8590, 9420)
      glide.set(
        1.28 + 0.19 * Math.sin(at * 0.0026),
        1.94 + 0.32 * Math.cos(at * 0.0039),
        0.81 + 0.3 * Math.sin(at * 0.002)
      )
      remote.position.lerpVectors(start, glide, approach).lerp(cut, lunge)
      remote.position.y += Math.sin(Math.PI * approach) * 0.46
      remote.visible = at > 610 && at < 10_660
      remote.scale.setScalar(
        mix(0.27, 0.86, approach) * (1 - step(at, 10_230, 10_660))
      )
    },
    remote,
  }
}

const sparksOf = (parent: Object3D) => {
  const gold = lit(0xff_c2_56)
  const white = lit(0xff_fb_da)

  const rays = Array.from({ length: 12 }, (_, i) => {
    const ray = joint(parent)
    ray.rotation.z = (i * Math.PI) / 6
    ray.rotation.y = 0.45 * Math.sin(i * 9)
    const streak = oval(ray, i % 2 ? white : gold, 0, 0, 0, 0.016, 0.083, 0.016)

    return streak
  })

  return (at: number, size: number) => {
    const scatter = seg(at, 0, 310)
    parent.visible = at >= 0 && scatter < 1
    parent.scale.setScalar(size)

    for (const [i, ray] of rays.entries()) {
      ray.position.y = 0.05 + scatter * (0.29 + 0.15 * Math.sin(i * 5))
      ray.scale.y = (1 - scatter) * 0.098
    }
  }
}

export const createVolley = (parent: Object3D) => {
  const bolt = joint(parent)
  const burst = joint(parent)
  burst.name = "sparks"
  const sparks = sparksOf(burst)
  const deflection = new Vector3()
  const from = new Vector3()
  const to = new Vector3()
  const light = lit(0xff_5b_2e)
  const core = lit(0xff_fa_a6)
  light.transparent = true
  light.opacity = 0.65
  light.depthWrite = false
  oval(bolt, light, 0, 0, 0, 0.014, 0.014, 0.155)
  oval(bolt, core, 0, 0, 0, 0.007, 0.007, 0.143)

  return (
    origin: Vector3,
    impact: Vector3,
    delta: number,
    shot: ReturnType<typeof shotAt>
  ) => {
    const sliced = shot.at === SLICE
    bolt.visible =
      delta >= -390 && delta < (shot.at === HIT ? 0 : 310) && !sliced
    burst.position.copy(impact)
    sparks(delta, sliced ? 1.8 : 1)

    if (!bolt.visible) {
      return
    }

    from.copy(origin)
    to.copy(impact)

    if (delta >= 0) {
      from.copy(impact)
      to.add(deflection.fromArray(shot.rebound))
    }

    bolt.position.lerpVectors(
      from,
      to,
      delta < 0 ? seg(delta, -390, 0) : seg(delta, 0, 310)
    )
    bolt.lookAt(to)
  }
}
