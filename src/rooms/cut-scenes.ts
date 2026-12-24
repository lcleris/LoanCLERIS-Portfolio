import type { Frame } from "./cut-scene"
import type { View } from "./overlay"
import type { Room } from "./room"
import type { RoomName } from "./stops"
import type { PerspectiveCamera } from "three"

import { createChart } from "./chart"
import { createCrane } from "./crane"
import { createCutScene } from "./cut-scene"
import { createHeart } from "./heart"
import { createReactor } from "./reactor"
import { createRush } from "./rush"

// The secret of each room. The desk room has its own (secrets.ts).
export const createCutScenes = (redraw: () => void) => {
  const scenes = [
    createCutScene("vertuoza", createCrane, redraw),
    createCutScene("masana", createHeart, redraw),
    createCutScene("orano", createReactor, redraw),
    createCutScene("candriam", createChart, redraw),
    createCutScene("tf1", createRush, redraw),
  ]

  return {
    furnish: (name: RoomName, room: Room) => {
      for (const scene of scenes) {
        if (scene.id === name) {
          scene.furnish(room)
        }
      }
    },
    keys: () => scenes.map(({ keys }) => keys()).find(({ way }) => way > 0),
    near: () => scenes.map(({ near }) => near()).find(({ way }) => way > 0),
    night: () => Math.max(...scenes.map(({ night }) => night())),
    place: (camera: PerspectiveCamera, view: View) => {
      for (const scene of scenes) {
        scene.place(camera, view)
      }
    },
    pose: (moment: Pick<Frame, "still" | "time">) => {
      for (const scene of scenes) {
        scene.pose(moment)
      }
    },
    step: (frame: Omit<Frame, "time">) => {
      for (const scene of scenes) {
        scene.step(frame)
      }
    },
    stop: () => {
      for (const scene of scenes) {
        scene.stop()
      }
    },
  }
}
