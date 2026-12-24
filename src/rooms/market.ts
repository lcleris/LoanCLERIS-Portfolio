import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"

import { Color, Vector3 } from "three"

import { land, mix, noise, seg, smooth } from "./journey"
import { EATEN_BY, LEAVES_AT } from "./market-bill"
import {
  CALM_BY,
  CALMS_AT,
  createMarketKeys,
  FOLDS_AT,
  PAID_BY,
  PAYS_AT,
} from "./market-keys"
import { createScreens } from "./market-screens"
import { cornersOf } from "./overlay"
import { mixShots } from "./stops"

const REST: Shot = [0.02, 1.2, 0, 6.2, 43, 25]
const NEAR: Shot = [0.12, 1.4, -0.3, 5.7, 41, 23]
const WIDE: Shot = [0.02, 1.4, 0, 6.2, 43, 23]

const ALARM = new Color(0.62, 0.075, 0.1)

// A red light turns green keys black: the room goes dim for the bill.
const DIM = new Color(0.36, 0.33, 0.42)
const BOOM = new Color(0.72, 1.12, 0.84)

// All is green and up: what a visitor with less motion sees.
const STILL_AT = PAID_BY + 600

const GREEN_AT = EATEN_BY + 50

// The middle of the two screens the keys go into, seen from the desk.
const SCREENS = new Vector3(0, 1.48, -0.14)

const RISERS = ["chair", "printer", "transcripts", "plant", "files"]

// The things of the room go up with the market, and come down with it.
const createRise = (room: Room) => {
  const things = RISERS.flatMap((name) => {
    const thing = room.part(name)

    return thing ? [{ thing, y: thing.position.y }] : []
  })

  return (at: number) => {
    for (const [i, { thing, y }] of things.entries()) {
      const wait = i * 130
      const up = land(seg(at, PAYS_AT + 300 + wait, PAYS_AT + 1300 + wait))
      const down = smooth(seg(at, CALMS_AT - 200, CALM_BY - 400 + wait * 0.6))

      thing.position.y =
        y +
        up *
          (1 - down) *
          (0.2 + noise(i, 129) * 0.12 + Math.sin(at / 420 + i * 2) * 0.03)
    }
  }
}

// A press on the screens turns the market red, until they swallow a dollar bill and give the chart
// back green.
export const createMarket = (room: Room) => {
  const desk = room.part("desk") ?? room.group
  const screens = createScreens(desk, room.part("ticker") ?? room.group)
  const keys = createMarketKeys(SCREENS.clone().add(desk.position))
  const rise = createRise(room)
  let last = 0

  return {
    figure: keys.figure,
    lightAt: (at) => {
      const alarm = smooth(seg(at, 200, 900))
      const dim = smooth(seg(at, FOLDS_AT, FOLDS_AT + 1000))
      const boom = smooth(seg(at, GREEN_AT, GREEN_AT + 700))
      const calm = smooth(seg(at, CALMS_AT, CALM_BY))
      const pulse = 0.95 + 0.05 * Math.sin(at / 200)

      return {
        colour: ALARM.clone().lerp(DIM, dim).lerp(BOOM, boom),
        share: alarm * mix(pulse, 1, dim) * (1 - calm),
      }
    },
    ms: CALM_BY + 500,
    outroAt: CALMS_AT + 200,
    pose: ({ at, call, way }) => {
      last = at ?? last

      const now = way > 0 ? last : 0

      keys.set(last)
      rise(now)
      screens.pose({
        green: -0.05 + 1.1 * smooth(seg(now, GREEN_AT, GREEN_AT + 900)),
        pull: smooth(seg(now, LEAVES_AT - 700, LEAVES_AT + 300)),
        red: -0.05 + 1.1 * smooth(seg(now, 100, 1500)),
        sheen: call,
        shown: way * (1 - smooth(seg(now, CALMS_AT, CALM_BY))),
        time: now / 1000,
      })
    },
    shotAt: (at) =>
      mixShots(
        mixShots(REST, NEAR, smooth(seg(at, 200, 1800))),
        WIDE,
        smooth(seg(at, EATEN_BY - 200, PAYS_AT + 900))
      ),
    stillAt: STILL_AT,
    target: () => cornersOf(screens.wall),
  } satisfies CutScene
}
