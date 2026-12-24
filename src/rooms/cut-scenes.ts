import type { Frame } from "./cut-scene"
import type { View } from "./overlay"
import type { Room } from "./room"
import type { RoomName } from "./stops"
import type { Color, PerspectiveCamera } from "three"

import { createCrane } from "./crane"
import { createCutScene } from "./cut-scene"
import { createDeploy } from "./deploy"
import { createDoctor } from "./doctor"
import { createHeart } from "./heart"
import { createMarket } from "./market"
import { createReactor } from "./reactor"
import { createRecipe } from "./recipe"
import { createRush } from "./rush"

// The secret of each room. The desk room has its own (secrets.ts).
export const createCutScenes = (redraw: () => void) => {
  const scenes = [
    createCutScene("vertuoza", createCrane, redraw),
    createCutScene("masana", createHeart, redraw),
    createCutScene("orano", createReactor, redraw),
    createCutScene("candriam", createMarket, redraw),
    createCutScene("cognacq-jay", createDoctor, redraw),
    createCutScene("tf1", createRush, redraw),
    createCutScene("kitchen", createRecipe, redraw),
    createCutScene("stack", createDeploy, redraw),
  ]

  return {
    furnish: (name: RoomName, room: Room) => {
      for (const scene of scenes) {
        if (scene.room === name) {
          scene.furnish(room)
        }
      }
    },
    keys: () => scenes.map(({ keys }) => keys()).find(({ way }) => way > 0),
    near: () => scenes.map(({ near }) => near()).find(({ way }) => way > 0),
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
    tint: (tint: Color) => {
      for (const scene of scenes) {
        scene.tint(tint)
      }
    },
  }
}
