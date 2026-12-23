import type { Act } from "./act"
import type { CatModels } from "./cat-models"
import type { View } from "./overlay"
import type { Room } from "./room"
import type { Color, Object3D, PerspectiveCamera, WebGLRenderer } from "three"

import { isKeyboardClick } from "../keyboard-click/keyboard-click"
import { createPlayer } from "./act"
import { loadCats } from "./cat-models"
import { createCats } from "./cats"
import { createDrive } from "./drive"
import { seg } from "./journey"
import { cornersOf, layOver } from "./overlay"
import { createTalk } from "./talk"

export interface Desk {
  cats: CatModels
  part: (name: string) => Object3D
  room: Room
}

type Secret = "bowl" | "loan"

const PLACES: Record<Secret, string> = { bowl: "bowl", loan: "chair" }

const isSecret = (name?: string): name is Secret =>
  name !== undefined && name in PLACES

interface Frame {
  atDesk: boolean
  // A poster is off the wall, in front of everything.
  covered: boolean
  here: number
  ms: number
  now: number
  still: boolean
}

export const createSecrets = (renderer: WebGLRenderer, redraw: () => void) => {
  const layer = document.querySelector<HTMLElement>("[data-secrets]")

  const buttons = [
    ...(layer?.querySelectorAll<HTMLElement>("[data-secret]") ?? []),
  ].flatMap((button) => {
    const { secret } = button.dataset

    return isSecret(secret) ? [{ button, secret }] : []
  })

  const listening = new AbortController()
  const { signal } = listening
  const player = createPlayer(redraw)
  const talk = createTalk(redraw)
  let room: Room | undefined
  let drive: Act | undefined
  let models: Promise<CatModels> | undefined
  let loaded: CatModels | undefined
  let meal: Act | undefined
  let present = false

  const partOf = (name: string) => {
    const part = room?.part(name)

    if (!part) {
      throw new Error(`No part named ${name}`)
    }

    return part
  }

  const fetchCats = async () => {
    models ??= loadCats(renderer)

    try {
      loaded = await models
    } catch (error) {
      models = undefined
      throw error
    }

    return loaded
  }

  const furnish = async () => {
    const cats = await fetchCats()

    if (room && !meal) {
      meal = createCats({ cats, part: partOf, room })
    }
  }

  const open = async (secret: Secret, instant: boolean) => {
    if (secret === "loan") {
      talk.say(instant)

      return
    }

    talk.hush(instant)
    await furnish()

    if (present && meal) {
      player.play(meal, performance.now())
    }
  }

  for (const { button, secret } of buttons) {
    const approach = () => {
      if (secret === "bowl") {
        furnish().catch(reportError)
      }
    }

    button.addEventListener("pointerenter", approach, { signal })
    button.addEventListener("focus", approach, { signal })
    button.addEventListener(
      "click",
      (event) => {
        event.stopPropagation()
        open(secret, isKeyboardClick(event)).catch(reportError)
      },
      { signal }
    )
  }

  addEventListener(
    "click",
    (event: MouseEvent) => {
      player.cut(performance.now())
      talk.hush(isKeyboardClick(event))
    },
    { signal }
  )
  addEventListener(
    "keydown",
    ({ key }: KeyboardEvent) => {
      if (key === "Escape") {
        player.cut(performance.now())
        talk.hush(true)
      }
    },
    { signal }
  )

  return {
    drive: () => {
      if (drive && present) {
        player.play(drive, performance.now())
      }
    },
    furnish: (desk: Room) => {
      room = desk
      drive = createDrive(desk)
    },
    mood: (here: number) => player.mood(here),
    place: (camera: PerspectiveCamera, view: View) => {
      if (!room || layer?.style.visibility !== "visible") {
        return
      }

      camera.updateMatrixWorld()

      for (const { button, secret } of buttons) {
        const item = room.part(PLACES[secret])

        if (item) {
          layOver(button, cornersOf(item), camera, view)
        }
      }

      talk.place(room, camera, view)
    },
    playing: () => player.playing(),
    // Runs after the room has taken its own pose.
    pose: ({ here, ms, now, still }: Omit<Frame, "atDesk" | "covered">) => {
      if (room && !still) {
        talk.pose(room, ms)
      }

      player.pose(here, now / 1000)
    },
    step: ({ atDesk, covered, now, still }: Omit<Frame, "here" | "ms">) => {
      present = atDesk

      if (!atDesk && player.playing()) {
        player.stop()
      }

      player.step(now, still)

      const free = room !== undefined && atDesk && !covered && !player.playing()

      if (!free) {
        talk.hush()
      }

      if (layer) {
        layer.style.visibility = free ? "visible" : "hidden"
      }
    },
    stop: () => {
      listening.abort()
      talk.hush(true)

      if (layer) {
        layer.style.visibility = "hidden"
      }
    },
    tint: (tint: Color) => {
      loaded?.tint(tint)
    },
  }
}

export const hereAt = (from: number, way: number) =>
  from === 0 ? 1 - seg(way, 0, 0.1) : 0
