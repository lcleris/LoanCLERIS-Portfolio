import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"

import {
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Vector3,
} from "three"

import { createFace } from "./doctor-faces"
import {
  createDoctorKeys,
  EATEN_BY,
  FED_BY,
  FEEDS_AT,
  healedAt,
  RISEN_BY,
  RISES_AT,
} from "./doctor-keys"
import { seg, smooth } from "./journey"
import { squareAt } from "./overlay"
import { piece } from "./toys"

const SHOT: Shot = [0.02, 0.8, 0.1, 5.3, 45, 27]

const CALM = new Color(1, 1, 1)
const RED = new Color(1, 0.2, 0.2)
const GREEN = new Color(0.28, 1, 0.5)
const LAMP = 0x5c_ff_a8

const ILL_AT = 150
const ILL_APART = 260
const HOP_MS = 520
const HOPS = 3
const CLOSES_AT = RISES_AT + 500

const PRESSED = new Vector3(-0.96, 0.32, 1.22)
const PRESSED_HALF = 0.4

const between = (at: number, from: number, to: number, ms = 400) =>
  smooth(seg(at, from, from + ms)) * (1 - smooth(seg(at, to, to + ms)))

const createComputer = (room: Room, line: number) => {
  const computer = room.part(`computer${line}`)

  if (!computer) {
    return []
  }

  const { x, y } = computer.position
  const { z: leans } = computer.rotation
  const poseFace = createFace(computer)
  const colour = new Color()
  const ill = ILL_AT + line * ILL_APART
  const glad = FED_BY - 250 + line * 130

  // The furniture of a room shares one material: a computer that changes colour needs its own.
  const skins = [computer, ...computer.children].flatMap((item) =>
    item instanceof Mesh &&
    item.material instanceof MeshBasicMaterial &&
    item.material.map
      ? [{ item, own: item.material.clone(), shared: item.material }]
      : []
  )

  for (const { item, own } of skins) {
    item.material = own
  }

  const pose = (at: number, way: number, wiggle: number) => {
    const healed = healedAt(at, line)
    const sick = smooth(seg(at, ill, ill + 500)) * (1 - healed) * way
    const hop = seg(at, glad, glad + HOPS * HOP_MS) * HOPS * Math.PI

    // It shivers now and then, not all the time.
    const shiver = Math.max(0, Math.sin(at / 230 + line)) * sick

    computer.position.x = x + Math.sin(at / 24) * shiver * 0.007
    computer.position.y = y + Math.abs(Math.sin(hop)) * 0.18 * way
    computer.rotation.z =
      leans + Math.sin(hop) * 0.07 * way + (line === 0 ? wiggle : 0)

    colour
      .copy(RED)
      // Through its own colour: straight from red to green is brown.
      .lerp(CALM, smooth(seg(healed, 0.65, 0.82)))
      .lerp(GREEN, smooth(seg(healed, 0.82, 1)))
      .lerp(CALM, 1 - between(at, ill, CLOSES_AT, 500) * way)

    for (const { own, shared } of skins) {
      own.color.copy(shared.color).multiply(colour)
    }

    poseFace(at, { healed, open: between(at, ill, CLOSES_AT, 260) * way })
  }

  return [pose]
}

// The plus the router has swallowed shines on its top while it sends the fix.
const createRouter = (room: Room) => {
  const router = room.part("switch")
  const sign = new Group()

  const paint = new MeshBasicMaterial({
    color: LAMP,
    depthWrite: false,
    transparent: true,
  })

  piece(sign, new PlaneGeometry(0.17, 0.51), paint)
  piece(sign, new PlaneGeometry(0.17, 0.17), paint, -0.17)
  piece(sign, new PlaneGeometry(0.17, 0.17), paint, 0.17)
  sign.position.y = 0.24
  sign.rotation.set(-Math.PI / 2, 0, Math.PI / 4)
  router?.add(sign)

  return (at: number, way: number) => {
    const shines = between(at, EATEN_BY - 250, FED_BY, 500) * way
    const gulp = Math.sin(seg(at, EATEN_BY - 350, FEEDS_AT) * Math.PI) * way

    sign.visible = shines > 0.01
    paint.opacity = shines * (0.85 + 0.15 * Math.sin(at / 200))

    if (router) {
      router.scale.y *= 1 + gulp * 0.22
    }
  }
}

// A press on the old computer makes the four of them ill. The keys build a plus, which goes into
// the router and heals them through the cables.
export const createDoctor = (room: Room) => {
  const keys = createDoctorKeys()
  const poseRouter = createRouter(room)

  const computers = [0, 1, 2, 3].flatMap((line) => createComputer(room, line))

  let last = 0

  return {
    figure: keys.figure,
    ms: RISEN_BY + 200,
    outroAt: RISES_AT + 300,
    pose: ({ at, call, way }) => {
      last = at ?? last
      keys.set(last)

      const now = way > 0 ? last : 0
      const wiggle = Math.sin(call * Math.PI * 6) * (1 - call) * 0.05

      for (const pose of computers) {
        pose(now, way, wiggle)
      }

      poseRouter(now, way)
    },
    shotAt: () => SHOT,
    // All are green and glad: what a visitor with less motion sees.
    stillAt: FED_BY + 100,
    target: (camera) => squareAt(PRESSED, PRESSED_HALF, camera),
  } satisfies CutScene
}
