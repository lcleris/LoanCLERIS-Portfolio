import type { Pose } from "./keys"
import type { Matrix4 } from "three"

import { Color, Quaternion, Vector3 } from "three"

import { land, noise, seg, smooth } from "./journey"
import { FIGURES, KEYS, makePose, poseKey } from "./keys"

const PACKS_AT = 700
const PACKS_APART = 260
const PACK_MS = 900
const LOADS_AT = 3000
const LOADS_APART = 330
const LOAD_MS = 750
export const LOADED_BY = LOADS_AT + 2 * LOADS_APART + LOAD_MS

const BOXES = 3
const EACH = KEYS / BOXES
const PLATE = 25
const TILES = PLATE * BOXES
const BLOCKS = [4, 4, 7]

// Two keys long, four deep and four high.
const WIDE = 0.118
const HIGH = 0.075
const DEEP = 0.075

const COLOURS = [0x7a_63_e0, 0x62_d8_c6, 0xf2_56_8c].map(
  (colour) => new Color(colour)
)

const WHITE = new Color(0xf7_f2_f6)

// Which container a key goes to, and its rank there: 25 tiles, what stands on them, and the
// packets that fill what is left.
const PLACES = (() => {
  const filled = [0, 0, 0]

  const boxOf = (i: number) => {
    if (i < TILES) {
      return Math.floor(i / PLATE)
    }

    let left = i - TILES

    for (const [box, count] of BLOCKS.entries()) {
      if (left < count) {
        return box
      }

      left -= count
    }

    return filled.findIndex((count) => count < EACH)
  }

  return Array.from({ length: KEYS }, (_, i) => {
    const box = boxOf(i)
    const rank = filled[box] ?? 0

    filled[box] = rank + 1

    return { box, rank }
  })
})()

const cellOf = (rank: number, out: Vector3) =>
  out.set(
    ((rank % 2) - 0.5) * WIDE,
    ((Math.floor(rank / 2) % 4) + 0.5) * HIGH,
    (Math.floor(rank / 8) - 1.5) * DEEP
  )

// The three layers pack themselves into three containers, ride on the ship, and unpack again.
export const createDeployKeys = (unloadsAt: number) => {
  const spot = new Vector3()
  const deck = new Vector3()
  const hover = new Vector3()
  const one = new Vector3()
  const turn = new Quaternion()
  let at = 0
  let ship: Matrix4 | undefined

  const pack = (pose: Pose, i: number, share: number) => {
    const { box, rank } = PLACES[i] ?? { box: 0, rank: 0 }
    const loads = LOADS_AT + box * LOADS_APART
    const t = seg(at, loads, loads + LOAD_MS)

    cellOf(rank, spot)
    hover.copy(spot).add(one.set(0.16, 0.4 + box * 0.5, 0.3))
    deck.copy(spot).add(one.set(-0.24 + box * 0.27, 0.235, 0))
    turn.identity()

    if (ship) {
      deck.applyMatrix4(ship)
      ship.decompose(one, turn, spot)
      turn.slerp(new Quaternion(), 1 - smooth(t))
    }

    const size = 1 + (ship ? spot.x - 1 : 0) * smooth(t)

    hover.lerp(deck, smooth(t))
    hover.y += 4 * t * (1 - t) * 0.5
    pose.place.lerp(hover, share)
    pose.turn.slerp(turn, share)
    pose.size.lerp(one.set(WIDE, HIGH, DEEP).multiplyScalar(size * 0.99), share)
    // A white stripe runs down each container.
    pose.colour.lerp(
      Math.floor(rank / 8) === 1 ? WHITE : (COLOURS[box] ?? WHITE),
      share
    )
  }

  const live = (pose: Pose, i: number, time: number) => {
    const box = PLACES[i]?.box ?? 0
    const leaves = PACKS_AT + box * PACKS_APART + noise(i, 181) * 350
    const goes = unloadsAt + (2 - box) * 160 + noise(i, 182) * 700
    const out = seg(at, leaves, leaves + PACK_MS)
    const back = seg(at, goes, goes + PACK_MS)

    // A packet waits while it is away, or it would jump from one layer to another.
    const waits =
      at < unloadsAt
        ? Math.max(0, at - leaves)
        : Math.min(0, at - goes - PACK_MS)

    poseKey(FIGURES.layers, i, time - waits / 1000, false, pose)

    const share = smooth(out) * (1 - land(back))

    if (share !== 0) {
      pack(pose, i, share)
      pose.place.y += 4 * back * (1 - back) * (0.3 + noise(i, 183) * 0.4)
    }
  }

  return {
    figure: { live, poses: Array.from({ length: KEYS }, () => makePose()) },
    set: (now: number, on: Matrix4) => {
      at = now
      ship = on
    },
  }
}
