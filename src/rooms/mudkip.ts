import type { Act } from "./act"
import type { Material, Object3D } from "three"

import {
  CatmullRomCurve3,
  CircleGeometry,
  ConeGeometry,
  DoubleSide,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three"

import { createBlob } from "./blob"
import { mix } from "./journey"
import { disc, enamel, joint, lit, oval, piece, step, tray } from "./toys"

const ballOf = (parent: Object3D) => {
  const ball = joint(parent)
  const lid = joint(ball, 0, 0, -0.175)
  const white = enamel(0xff_f9_f4)
  const black = enamel(0x24_20_34)
  const red = enamel(0xf4_30_45)
  const half = Math.PI / 2

  for (const [part, paint, angle, offset] of [
    [ball, white, half, 0],
    [lid, red, 0, 0.175],
  ] as const) {
    paint.side = DoubleSide
    piece(
      part,
      new SphereGeometry(0.18, 36, 16, 0, 2 * Math.PI, angle, half),
      paint,
      0,
      0,
      offset
    )
    disc(part, black, 0.181, 0.02, offset).rotation.x = 0

    const inside = piece(
      part,
      new CircleGeometry(0.15, 32),
      lit(0xc3_f5_ff),
      0,
      angle ? 0.011 : -0.011,
      offset
    )

    inside.rotation.x = angle ? -half : half
  }

  disc(ball, black, 0.056, 0.031, 0.178)
  disc(ball, white, 0.039, 0.017, 0.196)
  disc(ball, white, 0.026, 0.01, 0.209)

  return { ball, lid }
}

const finOf = (parent: Object3D, paint: Material, line: Material) => {
  const fin = joint(parent)
  oval(fin, paint, 0, 0.16, 0, 0.09, 0.21, 0.044)

  for (const side of [-1, 1]) {
    oval(fin, line, side * 0.022, 0.18, 0.041, 0.004, 0.095, 0.004).rotation.z =
      -side * 0.055
  }

  return fin
}

const headOf = (parent: Object3D, blue: Material, cream: Material) => {
  const head = joint(parent, 0, 0.41, 0.15)
  const ink = enamel(0x22_26_43)
  const orange = enamel(0xff_8b_15)
  const crest = finOf(head, enamel(0x23_86_e2), enamel(0x12_5a_ab))
  crest.position.set(0, 0.135, -0.06)
  oval(head, blue, 0, 0, 0, 0.267, 0.218, 0.238)
  oval(head, cream, 0, -0.084, 0.018, 0.238, 0.139, 0.219)

  const smile = new CatmullRomCurve3(
    [-1, -0.55, 0, 0.55, 1].map(
      (x) =>
        new Vector3(
          x * 0.19,
          -0.057 + x * x * 0.018,
          0.237 * Math.sqrt(1 - 0.52 * x * x)
        )
    )
  )

  piece(head, new TubeGeometry(smile, 20, 0.005, 6), ink)
  const eyes = []

  for (const side of [-1, 1]) {
    const eye = joint(head, side * 0.122, 0.044, 0.205)
    eyes.push(eye)
    oval(eye, ink, 0, 0, 0, 0.025, 0.043, 0.019)
    oval(eye, lit(0xff_ff_ff), -0.004, 0.017, 0.016, 0.009)
    oval(head, ink, side * 0.023, 0.001, 0.237, 0.004, 0.006, 0.004)
    const cheek = joint(head, side * 0.226, -0.032, 0.079)
    cheek.rotation.y = side * 0.45
    oval(cheek, orange, side * 0.018, 0, 0, 0.074, 0.075, 0.055)

    for (const angle of [-0.73, 0, 0.73]) {
      const ray = joint(cheek, side * 0.036, 0, 0)
      ray.rotation.z = side * (angle - Math.PI / 2)
      piece(ray, new ConeGeometry(0.046, 0.128, 10), orange, 0, 0.05)
    }
  }

  return { crest, eyes, head }
}

const creatureOf = (parent: Object3D) => {
  const body = joint(parent)
  const blue = enamel(0x39_b2_ff)
  const cream = enamel(0xe4_ed_ff)
  const tail = finOf(body, enamel(0xb8_d6_ff), enamel(0x73_9c_db))
  tail.position.set(0, 0.24, -0.24)
  tail.scale.set(1.34, 1.35, 1)
  tail.rotation.y = 1
  oval(body, blue, 0, 0.235, -0.05, 0.178, 0.148, 0.255)
  oval(body, cream, 0, 0.227, 0.057, 0.16, 0.144, 0.17)
  const legs: Object3D[] = []

  for (const x of [-0.121, 0.121]) {
    for (const z of [-0.164, 0.117]) {
      const leg = joint(body, x, 0.209, z)
      legs.push(leg)
      oval(leg, blue, 0, -0.083, 0, 0.069, 0.112, 0.067)
      oval(leg, blue, 0, -0.174, 0.013, 0.07, 0.036, 0.081)
    }
  }

  const { crest, eyes, head } = headOf(body, blue, cream)

  return {
    body,
    pose: (at: number, air: number) => {
      const t = at / 1000
      const nod = Math.sin(t * 4.3)
      head.rotation.set(
        0.06 * nod - air * 0.2,
        0.39 * Math.sin(t * 1.9),
        0.14 * Math.sin(t * 2.7)
      )
      head.position.y = 0.412 + nod * 0.012
      crest.rotation.x = -0.16 + 0.12 * Math.sin(t * 4.3 - 0.5)
      tail.rotation.x = -0.62 + 0.18 * Math.sin(t * 5)
      tail.rotation.z = 0.38 * Math.sin(t * 6)

      for (const [i, leg] of legs.entries()) {
        leg.rotation.x = air * (i % 2 ? -0.68 : 0.68)
      }

      for (const eye of eyes) {
        eye.scale.y = 1 - 0.94 * Math.max(0, Math.cos(t * 2.4)) ** 90
      }
    },
  }
}

export const createMudkip = (parent: Object3D, drawer: Object3D) => {
  const pull = tray(drawer)
  const group = joint(parent)
  const { ball, lid } = ballOf(group)
  const { body, pose } = creatureOf(group)
  const shadow = createBlob(0.72, 0.59)
  const contact = createBlob(0.41)
  group.add(shadow, contact)
  group.visible = false
  const rest = new Vector3(0.41, 0.184, 0.14)
  const landing = new Vector3(0.045, 0.041, 1)

  return {
    mood: (at) => ({
      away: 0,
      keys: 0,
      near: step(at, 300, 1580) * (1 - step(at, 6530, 7890)),
      night: 0,
    }),
    ms: 8100,
    outroAt: 5560,
    pose: ({ at, here }) => {
      const open = step(at, 0, 300) * (1 - step(at, 7740, 8040))
      const thrown = step(at, 260, 1280) * (1 - step(at, 6810, 7770))
      const leap = step(at, 1800, 2690) * (1 - step(at, 5600, 6390))
      const air = 4 * leap * (1 - leap)
      const bounce = step(at, 3860, 4500)
      const hop = 4 * bounce * (1 - bounce)
      group.visible = true
      group.scale.setScalar(here)
      ball.position.lerpVectors(pull(open), rest, thrown)
      ball.position.y += 0.57 * Math.sin(Math.PI * thrown)
      ball.rotation.y =
        0.35 +
        Math.PI * 2 * thrown -
        0.83 * step(at, 1640, 2570) * (1 - step(at, 5650, 6520))
      ball.scale.setScalar(mix(0.52, 0.81, thrown))
      lid.rotation.x = -1.54 * step(at, 1540, 1920) * (1 - step(at, 6340, 6730))
      contact.position.set(ball.position.x, 0.04, ball.position.z)
      contact.material.opacity = 0.4 * thrown ** 8
      body.visible = leap > 0
      body.position.lerpVectors(ball.position, landing, leap)
      body.position.y += 0.56 * air + 0.15 * hop
      body.rotation.y = 0.21 + 0.44 * Math.sin(at * 0.0017)
      const size = mix(0.13, 0.88, step(leap, 0, 0.6))

      const squash =
        0.17 * Math.exp(-(((at - 2710) / 100) ** 2)) +
        0.12 * Math.exp(-(((at - 4500) / 100) ** 2))

      body.scale.set(size, size * (1 - squash), size)
      pose(at, air + hop)
      shadow.position.set(body.position.x, 0.042, body.position.z)
      shadow.material.opacity = 0.5 * leap * (1 - air) * (1 - 0.46 * hop)
    },
    readyAt: 2800,
    rest: () => {
      pull(0)
      group.visible = false
    },
    shot: [-0.06, 1.08, 0.02, 5.76, 15, 25],
    stillAt: 3250,
  } satisfies Act
}
