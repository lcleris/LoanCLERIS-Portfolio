import type { Leg } from "./journey"
import type { View } from "./overlay"
import type { Room } from "./room"
import type { Shot } from "./stops"
import type { PerspectiveCamera } from "three"

import { Vector3 } from "three"

import { gapShare, mix, seg, smooth } from "./journey"
import { layOver } from "./overlay"
import { createRush, RUSH_MS, RUSH_OUTRO_AT, RUSH_STILL_AT } from "./rush"
import { STOPS } from "./stops"

const STOP = STOPS.findIndex(({ id }) => id === "tf1")

const WIDE: Shot = [0, 1.12, -0.75, 4.2, 44, 25]
const CLOSE: Shot = [1.1, 1.2, 0.5, 2.5, 44, 17]

// The whole kitchen, then the TV camera in its hat, then the kitchen again.
const shotAt = (at: number) => {
  const close = smooth(seg(at, 6500, 7500)) - smooth(seg(at, 8900, 9700))
  const on = (i: 0 | 1 | 2 | 3 | 4 | 5) => mix(WIDE[i], CLOSE[i], close)

  return [on(0), on(1), on(2), on(3), on(4), on(5)] satisfies Shot
}

const BELL_HALF = 0.35
const STILL_MS = 4000

interface Frame {
  leg: Leg
  ms: number
  still: boolean
}

const hereAt = ({ from, to, way }: Leg) => {
  if (from === STOP) {
    return 1 - seg(way, 0, 0.1)
  }

  return to === STOP ? seg(way, 0.9, 1) : 0
}

// A square that faces the camera, with room for a finger around a small thing.
const squareAt = (middle: Vector3, half: number, camera: PerspectiveCamera) => {
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
  const up = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1)

  return [-half, half].flatMap((x) =>
    [-half, half].map((y) =>
      middle.clone().addScaledVector(right, x).addScaledVector(up, y)
    )
  )
}

// The secret of the kitchen: a visitor rings the bell, and the dinner rush plays by itself.
export const createKitchen = (redraw: () => void) => {
  const layer = document.querySelector<HTMLElement>("[data-rush]")
  const button = layer?.querySelector<HTMLElement>("button")
  const listening = new AbortController()
  const { signal } = listening
  let rush: ReturnType<typeof createRush> | undefined
  // Milliseconds since the bell, while the rush plays.
  let spent: number | undefined
  let here = 0
  let near = 0
  let shot = WIDE

  const play = (from?: number) => {
    spent = from
    layer?.toggleAttribute("data-playing", from !== undefined)
    redraw()
  }

  button?.addEventListener(
    "click",
    () => {
      if (rush && spent === undefined) {
        play(0)
      }
    },
    { signal }
  )

  addEventListener(
    "keydown",
    ({ key }: KeyboardEvent) => {
      if (key === "Escape" && spent !== undefined) {
        play()
      }
    },
    { signal }
  )

  return {
    detour: () => ({ shot, way: near * here }),
    furnish: (room: Room) => {
      rush = createRush(room)
    },
    place: (camera: PerspectiveCamera, view: View) => {
      if (button && rush && here === 1) {
        const middle = rush.bell.getWorldPosition(new Vector3())

        camera.updateMatrixWorld()
        layOver(button, squareAt(middle, BELL_HALF, camera), camera, view)
      }
    },
    // Runs after the room has taken its own pose.
    pose: ({ still, time }: { still: boolean; time: number }) => {
      // At rest the bell moves a little now and then, so that a visitor sees that it can.
      const call = still || spent !== undefined ? 1 : seg(time % 5, 0, 0.9)

      rush?.pose(
        here,
        still && spent !== undefined ? RUSH_STILL_AT : spent,
        call
      )
    },
    step: ({ leg, ms, still }: Frame) => {
      here = hereAt(leg)

      if (spent !== undefined) {
        spent += ms

        if (here < 1 || spent >= (still ? STILL_MS : RUSH_MS)) {
          play()
        }
      }

      if (spent !== undefined) {
        shot = shotAt(still ? RUSH_STILL_AT : spent)
      }

      const goal = Number(spent !== undefined && spent < RUSH_OUTRO_AT)

      near = still ? goal : mix(near, goal, gapShare(0.06, ms))

      if (layer) {
        layer.style.visibility = rush && here === 1 ? "visible" : "hidden"
      }
    },
    stop: () => {
      listening.abort()
      play()

      if (layer) {
        layer.style.visibility = "hidden"
      }
    },
  }
}
