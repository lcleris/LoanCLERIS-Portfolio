import type { Leg } from "./journey"
import type { Figure } from "./keys"
import type { View } from "./overlay"
import type { Room } from "./room"
import type { Shot } from "./stops"
import type { Color, PerspectiveCamera, Vector3 } from "three"

import { clamp, gapShare, mix, seg } from "./journey"
import { layOver } from "./overlay"
import { STOPS } from "./stops"

const STILL_MS = 4000
const CUT_MS = 600

interface Moment {
  // Milliseconds since the press. With none, the room is at rest.
  at: number | undefined
  // From 0 to 1 now and then at rest, for the thing to press to show that it moves.
  call: number
  // 1 at the stop, and 0 once the page has left for the next room.
  here: number
  still: boolean
  // 1 while the scene plays, and down to 0 when a visitor cuts it short.
  way: number
}

interface Light {
  colour: Color
  share: number
}

// What a room plays by itself once a visitor has found the thing to press.
export interface CutScene {
  // What the 96 keys build in the scene, if they leave the figure of the stop.
  figure?: Figure
  // The colour that falls on the room, and how much of it.
  lightAt?: (at: number) => Light
  ms: number
  // The camera of the page goes back to its place from here.
  outroAt: number
  // Runs after the room has taken its own pose. It ends as it began.
  pose: (moment: Moment) => void
  shotAt: (at: number) => Shot
  // The moment shown to a visitor who asked for less motion.
  stillAt: number
  target: (camera: PerspectiveCamera) => Vector3[]
}

export interface Frame {
  leg: Leg
  ms: number
  still: boolean
  time: number
}

export const createCutScene = (
  id: string,
  create: (room: Room) => CutScene,
  redraw: () => void
) => {
  const stop = STOPS.findIndex((item) => item.id === id)
  const button = document.querySelector<HTMLElement>(`[data-cut-scene=${id}]`)
  const listening = new AbortController()
  const { signal } = listening
  let scene: CutScene | undefined
  // Milliseconds since the press, while the scene plays.
  let spent: number | undefined
  let shot: Shot | undefined
  let here = 0
  let light: Light | undefined
  let near = 0
  let way = 0

  const hereAt = ({ from, to, way: gone }: Leg) => {
    if (from === stop) {
      return 1 - seg(gone, 0, 0.1)
    }

    return to === stop ? seg(gone, 0.9, 1) : 0
  }

  const play = (from?: number) => {
    spent = from
    button?.toggleAttribute("data-playing", from !== undefined)
    redraw()
  }

  button?.addEventListener(
    "click",
    () => {
      if (scene && spent === undefined && way === 0) {
        way = 1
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

  const advance = (ms: number, still: boolean) => {
    if (spent === undefined || !scene) {
      way = still ? 0 : clamp(way - ms / CUT_MS)

      return
    }

    spent += ms

    if (spent >= (still ? STILL_MS : scene.ms)) {
      way = 0
      play()
    } else if (here < 1) {
      play()
    } else {
      const at = still ? scene.stillAt : spent

      shot = scene.shotAt(at)
      light = scene.lightAt?.(at)
    }
  }

  return {
    furnish: (room: Room) => {
      scene = create(room)
    },
    keys: () => ({ figure: scene?.figure, way }),
    near: () => ({ shot, way: near * here }),
    place: (camera: PerspectiveCamera, view: View) => {
      if (button && scene && here === 1) {
        camera.updateMatrixWorld()
        layOver(button, scene.target(camera), camera, view)
      }
    },
    pose: ({ still, time }: Pick<Frame, "still" | "time">) => {
      const playing = spent !== undefined

      scene?.pose({
        at: playing && still ? scene.stillAt : spent,
        call: still || playing ? 1 : seg(time % 5, 0, 0.9),
        here,
        still,
        way,
      })
    },
    room: STOPS[stop]?.room,
    step: ({ leg, ms, still }: Omit<Frame, "time">) => {
      here = hereAt(leg)
      advance(ms, still)

      const goal = Number(spent !== undefined && spent < (scene?.outroAt ?? 0))

      near = still ? goal : mix(near, goal, gapShare(0.06, ms))

      if (button) {
        button.style.visibility = scene && here === 1 ? "visible" : "hidden"
      }
    },
    stop: () => {
      listening.abort()
      play()

      if (button) {
        button.style.visibility = "hidden"
      }
    },
    tint: (tint: Color) => {
      if (light) {
        tint.lerp(light.colour, light.share * way)
      }
    },
  }
}
