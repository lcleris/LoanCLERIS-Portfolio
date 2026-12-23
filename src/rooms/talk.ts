import type { View } from "./overlay"
import type { Room } from "./room"
import type { PerspectiveCamera } from "three"

import { Vector3 } from "three"

import { clamp, gapShare, mix, seg } from "./journey"

const WAVE_MS = 1600
const ABOVE_HEAD = 0.52
const GAP_PX = 14
const EDGE_PX = 16
const TOP_BAR_PX = 72
const TAIL_ROOM_PX = 18

// Loan turns to the visitor and says one line at each press. The lines are in the page
// (src/panels/intro/secrets.tsx), one of them shown.
export const createTalk = (redraw: () => void) => {
  const bubble = document.querySelector<HTMLElement>("[data-speech]")

  const lines = [
    ...(bubble?.querySelectorAll<HTMLElement>("[data-hint]") ?? []),
  ]

  const head = new Vector3()
  let said = -1
  let speaks = false
  let turned = 0
  let since = 0

  const show = (on: boolean, instant: boolean) => {
    if (speaks === on) {
      return
    }

    speaks = on
    bubble?.toggleAttribute("data-open", on)
    bubble?.toggleAttribute("data-instant", instant)
    redraw()
  }

  return {
    hush: (instant = false) => {
      show(false, instant)
    },
    place: (room: Room, camera: PerspectiveCamera, view: View) => {
      const face = room.part("face")

      if (!(speaks && bubble && face)) {
        return
      }

      face.getWorldPosition(head)
      head.y += ABOVE_HEAD
      head.project(camera)

      const x = ((head.x + 1) / 2) * view.width
      const y = ((1 - head.y) / 2) * view.height
      const { offsetHeight: tall, offsetWidth: wide } = bubble

      const left = clamp(x - wide / 2, EDGE_PX, view.width - wide - EDGE_PX)
      const top = Math.max(TOP_BAR_PX, y - tall - GAP_PX)

      bubble.style.translate = `${left}px ${top}px`
      bubble.style.setProperty(
        "--tail",
        `${clamp(x - left, TAIL_ROOM_PX, wide - TAIL_ROOM_PX)}px`
      )
    },
    // Runs after the life of the room, which may have him at work, his back to the visitor.
    pose: (room: Room, ms: number) => {
      const chair = room.part("chair")
      const forearm = room.part("forearm")

      since += ms
      turned = mix(turned, Number(speaks), gapShare(0.12, ms))

      if (!(chair && forearm) || turned < 0.001) {
        return
      }

      const wave = 1 - seg(since, WAVE_MS - 400, WAVE_MS)

      chair.rotation.y = mix(chair.rotation.y, 0, turned)
      forearm.rotation.x = mix(forearm.rotation.x, 0, turned)
      forearm.rotation.z = mix(
        forearm.rotation.z,
        wave * Math.sin(since * 0.011) * 0.28,
        turned
      )
    },
    say: (instant: boolean) => {
      said = (said + 1) % Math.max(1, lines.length)
      since = 0

      for (const [i, line] of lines.entries()) {
        line.hidden = i !== said
      }

      show(true, instant)
      redraw()
    },
  }
}
