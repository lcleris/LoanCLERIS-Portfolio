import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"
import type { Object3D } from "three"

import {
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Vector3,
} from "three"

import { land, seg, smooth } from "./journey"
import { squareAt } from "./overlay"
import {
  BORN_AT,
  createReactorKeys,
  HUSH_AT,
  jitter,
  shakeAt,
  STARTS_AT,
} from "./reactor-keys"
import { createPool, createStar, createSteam } from "./reactor-light"
import { mixShots } from "./stops"

const MS = 13_000

const DARK = new Color(0x4a_55_a8)

// The star shines, with the keys around it: what a visitor with less motion sees.
const STILL_AT = 8400
const OUTRO_AT = 10_900

const WIDE: Shot = [0.05, 1.2, 0, 5, 47, 23]
const CLOSE: Shot = [0.1, 1.2, 0.08, 4.2, 47, 19]

const FADES_AT = 9900

// Measured from the console, which carries the button in and out of the room.
const BUTTON = new Vector3(0.88, 0.785, 0.195)
const BUTTON_AXIS = new Vector3(0, 0.857, 0.515)
const BUTTON_HALF = 0.35

// The turns are whole, so that the valve ends where the room holds it.
const VALVE_TURNS = 5
const RATTLES = ["drums", "wheel", "cabinet"] as const

const powerAt = (at: number) =>
  smooth(seg(at, STARTS_AT, 2600)) * (1 - smooth(seg(at, 10_300, 12_000)))

// The red button of the room is baked in the console: this one goes over it, and moves.
const createButton = (desk: Object3D) => {
  const button = new Mesh(
    new CylinderGeometry(0.066, 0.07, 0.1, 32),
    new MeshLambertMaterial({ color: 0xff_43_38 })
  )

  button.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), BUTTON_AXIS)
  desk.add(button)

  return {
    button,
    push: (down: number) => {
      button.position
        .copy(BUTTON)
        .addScaledVector(BUTTON_AXIS, 0.055 - down * 0.045)
    },
  }
}

const createRattles = (room: Room) => {
  const things = RATTLES.flatMap((name) => {
    const thing = room.part(name)

    return thing ? [{ base: thing.position.clone(), thing }] : []
  })

  return (at: number) => {
    const shake = shakeAt(at)
    const jump = seg(at, BORN_AT, BORN_AT + 520)

    for (const [i, { base, thing }] of things.entries()) {
      thing.position.set(
        base.x + jitter(at, i + 3) * shake * 0.016,
        base.y +
          Math.abs(jitter(at, i + 6)) * shake * 0.022 +
          4 * jump * (1 - jump) * 0.22,
        base.z + jitter(at, i + 9) * shake * 0.016
      )
    }
  }
}

// A press on the red button starts the reactor, and a small star is born over the pool.
export const createReactor = (room: Room) => {
  const group = new Group()
  const lights = new Group()
  const { button, push } = createButton(room.part("console") ?? room.group)
  const posePool = createPool(lights)
  const poseStar = createStar(lights)
  const poseSteam = createSteam(lights)
  const rattle = createRattles(room)
  const keys = createReactorKeys()
  const wheel = room.part("wheel")
  let last = 0

  group.add(lights)
  room.group.add(group)

  return {
    figure: keys.figure,
    lightAt: (at) => ({
      colour: DARK,
      share:
        smooth(seg(at, 200, 1500)) *
        (1 - smooth(seg(at, 10_400, 12_200))) *
        (1 - 0.45 * land(seg(at, BORN_AT, BORN_AT + 300))),
    }),
    ms: MS,
    outroAt: OUTRO_AT,
    pose: ({ at, call, here, still, way }) => {
      last = at ?? last
      group.visible = here > 0
      group.scale.setScalar(Math.max(0.001, here))
      lights.visible = way > 0

      if (way <= 0) {
        rattle(0)
        // At rest the button bounces now and then, so that a visitor sees that it moves.
        push(Math.abs(Math.sin(call * Math.PI * 3)) * (1 - call))

        return
      }

      push(smooth(seg(last, 0, 120)) * (1 - land(seg(last, 12_000, 12_400))))
      keys.set(last)
      // The star takes the light over from the water.
      posePool(
        last,
        powerAt(last) * way * (1 - 0.6 * smooth(seg(last, BORN_AT, 6500)))
      )
      poseStar(last, BORN_AT, FADES_AT)
      poseSteam(last, powerAt(last) * way)
      rattle(last)

      if (wheel && !still) {
        const turned = smooth(seg(last, STARTS_AT, 11_500))

        wheel.rotation.y += turned * VALVE_TURNS * Math.PI * 2
      }
    },
    // The camera goes to the atom, is thrown back by the birth, and comes to see the star.
    shotAt: (at) => {
      const near = at < BORN_AT ? seg(at, 2600, HUSH_AT) : seg(at, 7200, 8300)
      const away = at < BORN_AT ? 0 : 1 - land(seg(at, BORN_AT, BORN_AT + 500))
      const leaves = smooth(seg(at, 9700, 10_800))
      const shake = shakeAt(at) * 0.022

      const shot = mixShots(
        WIDE,
        CLOSE,
        Math.max(smooth(near), away) * (1 - leaves)
      )

      return [
        shot[0] + jitter(at, 21) * shake,
        shot[1] + jitter(at, 22) * shake,
        shot[2] - jitter(at, 21) * shake,
        shot[3],
        shot[4],
        shot[5],
      ]
    },
    stillAt: STILL_AT,
    target: (camera) =>
      squareAt(button.getWorldPosition(new Vector3()), BUTTON_HALF, camera),
  } satisfies CutScene
}
