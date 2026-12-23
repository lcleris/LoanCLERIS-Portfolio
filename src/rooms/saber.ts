import type { Act, Moment } from "./act"
import type { Desk } from "./secrets"
import type { Object3D } from "three"

import {
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  MathUtils,
  Vector3,
} from "three"

import { HIT, shotAt, SLICE, stanceAt } from "./fencing"
import { clamp, mix } from "./journey"
import { createStance } from "./standing"
import { enamel, joint, lit, oval, piece, step, tray } from "./toys"
import { createTrainer, createVolley } from "./trainer"

const BLUE = 0x22_88_ff
const GREEN = 0x22_ef_76
const RED = 0xff_20_35
const OUT = 10_800
const END = 12_650

const pointBlade = (direction: Vector3, at: number) => {
  const { angle, depth } = stanceAt(at)

  return direction.set(
    Math.cos(angle) * Math.cos(depth),
    Math.sin(angle),
    Math.cos(angle) * Math.sin(depth)
  )
}

const saberOf = (parent: Object3D) => {
  const hilt = joint(parent)
  hilt.name = "saber-hilt"
  const chrome = enamel(0xdd_df_fc)
  const black = enamel(0x24_20_34)
  const energy = lit(BLUE)
  energy.transparent = true
  energy.opacity = 0.38
  energy.depthWrite = false
  const blade = joint(hilt, 0, 0.17)
  const haze = lit(BLUE)
  haze.transparent = true
  haze.depthWrite = false
  haze.opacity = 0.19
  piece(hilt, new CylinderGeometry(0.036, 0.036, 0.34, 18), black)

  for (const height of [-0.154, -0.123, -0.091, 0.089, 0.14, 0.16]) {
    piece(hilt, new CylinderGeometry(0.048, 0.048, 0.02, 18), chrome, 0, height)
  }

  oval(hilt, energy, 0, 0.116, 0.035, 0.017)

  for (const [paint, radius] of [
    [haze, 0.076],
    [energy, 0.043],
    [lit(0xff_ff_ff), 0.024],
  ] as const) {
    piece(
      blade,
      new CylinderGeometry(radius, radius, 1.17, 20),
      paint,
      0,
      0.585
    )
    oval(blade, paint, 0, 1.17, 0, radius)
  }

  const fingers = joint(hilt)
  const skin = enamel(0xe4_a3_83)

  for (const height of [-0.045, -0.015, 0.015, 0.045]) {
    oval(fingers, skin, 0, height, 0.029, 0.049, 0.018, 0.023)
  }

  return {
    hilt,
    pose: (at: number, flight: number) => {
      const colour = at < 4600 ? BLUE : GREEN

      const length =
        MathUtils.smootherstep(at, 1400, 1810) *
        (1 - MathUtils.smootherstep(at, 10_530, 11_060))

      const change =
        MathUtils.smootherstep(at, 4270, 4600) -
        MathUtils.smootherstep(at, 4600, 4930)

      const rage =
        MathUtils.smootherstep(at, 7750, 8140) -
        MathUtils.smootherstep(at, 8140, 8530)

      energy.color.set(at < 8140 ? colour : RED)
      haze.color.copy(energy.color)
      fingers.visible = flight >= 0.997
      blade.visible = length > 0
      blade.scale.y = length * (1 - change - rage)
      const { angle, depth } = stanceAt(at)
      hilt.rotation.set(0, -depth, angle - Math.PI / 2, "YXZ")
      hilt.rotateZ((1 - flight) * (Math.PI * 1.5))
    },
  }
}

// A short sweep through the actual hand positions keeps the fast cuts
// legible. Sampling in milliseconds keeps the arc identical at any frame rate.
const trailOf = (
  parent: Object3D,
  hold: (at: number, here: number) => Vector3
) => {
  const ribbon = new BufferGeometry()
  const strips = 6

  const points = new Float32BufferAttribute(
    new Float32Array((strips + 1) * 6),
    3
  )

  const colours: number[] = []
  const faces: number[] = []

  for (let i = 0; i <= strips; i += 1) {
    const fade = (1 - i / strips) ** 2
    colours.push(1, 1, 1, 0.05 * fade, 1, 1, 1, 0.42 * fade)

    if (i > 0) {
      const n = i * 2
      faces.push(n - 2, n - 1, n, n, n - 1, n + 1)
    }
  }

  ribbon.setAttribute("position", points)
  ribbon.setAttribute("color", new Float32BufferAttribute(colours, 4))
  ribbon.setIndex(faces)
  const tint = lit(BLUE)
  tint.transparent = true
  tint.side = DoubleSide
  tint.vertexColors = true
  tint.depthWrite = false
  const arc = piece(parent, ribbon, tint)
  arc.frustumCulled = false
  const tip = new Vector3()
  const direction = new Vector3()

  return (at: number, here: number) => {
    tint.opacity =
      step(at, 1740, 1920) -
      step(at, 4200, 4320) +
      step(at, 4960, 5090) -
      step(at, 7540, HIT) +
      step(at, 8590, 8750) -
      step(at, 10_350, 10_520)
    arc.visible = tint.opacity > 0

    if (!arc.visible) {
      return
    }

    const colour = at < 4600 ? BLUE : GREEN
    tint.color.set(at < HIT ? colour : RED)

    for (let i = 0; i <= strips; i += 1) {
      const time = at - i * 12
      const hand = hold(time, here)
      pointBlade(direction, time)
      tip.copy(hand).addScaledVector(direction, 0.27)
      points.setXYZ(i * 2, tip.x, tip.y, tip.z)
      tip.copy(hand).addScaledVector(direction, 1.34)
      points.setXYZ(i * 2 + 1, tip.x, tip.y, tip.z)
    }

    points.needsUpdate = true
  }
}

const reactionOf = (parent: Object3D) => {
  const scowl = joint(parent)
  const ink = enamel(0x2b_22_31)

  for (const side of [-1, 1]) {
    oval(
      scowl,
      ink,
      side * 0.079,
      0.226,
      -0.175,
      0.061,
      0.016,
      0.012
    ).rotation.z = side * 0.39
  }

  oval(scowl, enamel(0xe9_a3_7e), 0, 0.084, -0.166, 0.064, 0.03, 0.014)
  oval(scowl, ink, 0, 0.092, -0.181, 0.038, 0.008, 0.007)

  return scowl
}

const duelist = (part: Desk["part"], group: Object3D) => {
  const arm = part("forearm")
  const face = part("face")
  const chair = part("chair")
  const body = part("loan")
  const stand = createStance(body, part("loan-mesh"), group)
  const scowl = reactionOf(group)
  scowl.visible = false
  const palm = new Vector3()
  const aim = new Vector3()

  const initial = [arm, face, chair].map((item) => ({
    item,
    turn: item.rotation.clone(),
  }))

  let playing = false

  const hold = (at: number, here: number) => {
    const engaged = step(at, 0, 490) * (1 - step(at, 12_210, END)) * here
    const rise = step(at, 490, 1060) * (1 - step(at, 11_570, 12_210)) * here
    const stride = step(at, 740, 1450) * (1 - step(at, 10_970, 11_750)) * here
    const { dip, elbow, lean, sweep, twist } = stanceAt(at)

    // Swivel toward the open drawer before rising. The chair stays put
    // during the bout, while the hips and shoulders turn independently.
    chair.rotation.y = mix(chair.rotation.y, mix(1.19, 0.31, rise), engaged)
    stand(
      rise,
      stride,
      rise * twist,
      -0.12 * Math.sin(rise * Math.PI) + lean * rise,
      dip * stride
    )
    arm.rotation.x = mix(arm.rotation.x, elbow, engaged)
    arm.rotation.z = mix(arm.rotation.z, sweep, engaged)

    return arm.localToWorld(palm.set(0.055, 0.27, -0.07))
  }

  const watch = (at: number, target: Vector3, here: number) => {
    const engaged = step(at, 0, 350) * (1 - step(at, 12_210, END)) * here

    const recoil =
      step(at, HIT, HIT + 130) * (1 - step(at, HIT + 130, HIT + 560))

    const angry =
      step(at, HIT + 250, HIT + 600) * (1 - step(at, 10_560, 11_150))

    scowl.visible = angry > 0.38

    if (scowl.visible && scowl.parent !== face) {
      face.add(scowl)
    }

    // Work in the neck's frame, including the chair swivel and torso lean.
    body.worldToLocal(aim.copy(target)).sub(face.position)
    const pitch = Math.atan2(aim.y - 0.19, Math.hypot(aim.x, aim.z))
    const yaw = Math.atan2(-aim.x, -aim.z)
    face.rotation.set(
      engaged * (clamp(pitch, -0.46, 0.48) + 0.39 * recoil - 0.08 * angry),
      mix(face.rotation.y, clamp(yaw, -1.12, 1.12), engaged),
      mix(face.rotation.z, -0.21 * recoil, engaged),
      "YXZ"
    )
  }

  return {
    begin: () => {
      if (!playing) {
        for (const { item, turn } of initial) {
          turn.copy(item.rotation)
        }

        playing = true
      }
    },
    hold,
    rest: () => {
      scowl.visible = false
      stand(0, 0, 0, 0)
      group.add(scowl)

      for (const { item, turn } of initial) {
        item.rotation.copy(turn)
      }

      playing = false
    },
    watch,
  }
}

export const createSaber = (
  parent: Object3D,
  drawer: Object3D,
  part: Desk["part"]
) => {
  const group = joint(parent)
  const { hilt, pose } = saberOf(group)
  const player = duelist(part, group)
  const sweep = trailOf(group, player.hold)
  const trainer = createTrainer(group)
  const volley = createVolley(group)
  const pull = tray(drawer)
  const impact = new Vector3()
  const origin = new Vector3()
  const target = new Vector3()
  const direction = new Vector3()
  let sampled = 0

  // Sample the launch and contact poses once per shot. A projectile keeps
  // its line even while both the muzzle and the blade are moving.
  const sample = (shot: ReturnType<typeof shotAt>) => {
    const hand = player.hold(shot.at, 1)
    impact
      .copy(hand)
      .addScaledVector(pointBlade(direction, shot.at), shot.reach)

    if (shot.at !== SLICE) {
      trainer.place(shot.at - 390, impact)

      if (shot.at === HIT) {
        player.watch(shot.at, trainer.remote.position, 1)
        part("face").localToWorld(impact.set(0, 0.12, -0.17))
      }

      trainer.aim(impact, 0)
      trainer.remote.localToWorld(origin.set(0, 0, 0.34))
    }

    sampled = shot.at
  }

  const play = ({ at, here }: Moment) => {
    const shot = shotAt(at)
    const delta = at - shot.at
    const open = step(at, 0, 300) * (1 - step(at, 12_300, 12_600))
    const flight = step(at, 310, 1370) * (1 - step(at, 11_320, 12_330))
    player.begin()

    if (at >= 1700 && sampled !== shot.at) {
      sample(shot)
    }

    sweep(at, here)
    const hand = player.hold(at, here)
    const home = pull(open)
    group.visible = true
    hilt.position.lerpVectors(home, hand, flight)
    hilt.position.y += Math.sin(Math.PI * flight) * 0.84
    pose(at, flight)

    trainer.place(at, impact)
    target.copy(trainer.remote.position).lerp(home, step(at, 10_230, 11_060))
    player.watch(at, target, here)
    part("face").localToWorld(target.set(0, 0.16, -0.17))
    const lock = step(delta, -570, -390) * (1 - step(delta, -170, 80))
    target.lerp(impact, shot.at === SLICE ? 0 : lock)
    trainer.aim(target, step(at, 8710, SLICE))
    trainer.fire(at, shot.at)
    volley(origin, impact, delta, shot)
  }

  return {
    mood: (at) => ({
      away: 0,
      keys: 0,
      near: step(at, 300, 1840) * (1 - step(at, OUT, 12_400)),
      night: 0,
    }),
    ms: END,
    pose: play,
    rest: () => {
      sampled = 0
      player.rest()
      pull(0)
      group.visible = false
    },
    shot: [-0.08, 1.15, 0.02, 5.85, 12, 17],
    stillAt: 9960,
  } satisfies Act
}
