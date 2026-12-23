import type { Life } from "./lives"
import type { Room } from "./room"
import type { RoomName } from "./stops"

const BUILD_MS = 2100
const LATE_BUILD_MS = 900
const RETRY_MS = 5000

interface Furnished {
  life?: Life
  room: Room
}

export interface Loaded extends Furnished {
  build: number
}

type Slot =
  | { state: "loading" }
  | { again: number; state: "failed" }
  | (Loaded & { state: "ready" })

export const createShelf = (
  furnish: (name: RoomName) => Promise<Furnished>
) => {
  const slots = new Map<RoomName, Slot>()
  let visiting: ReadonlySet<RoomName> = new Set()
  let first: Loaded | undefined

  const load = async (name: RoomName) => {
    slots.set(name, { state: "loading" })

    try {
      const furnished = await furnish(name)

      const slot = {
        ...furnished,
        build: first ? LATE_BUILD_MS : BUILD_MS,
        state: "ready",
      } as const

      first ??= slot
      slots.set(name, slot)
    } catch (error) {
      slots.set(name, {
        again: performance.now() + RETRY_MS,
        state: "failed",
      })
      throw error
    }
  }

  return {
    first: () => first,
    ready: () =>
      [...slots].flatMap(([name, slot]) =>
        slot.state === "ready" ? [[name, slot] as const] : []
      ),
    // The rooms of the leg never queue: on a slow network, a jump would wait for rooms that
    // were left behind.
    update: (
      leg: ReadonlySet<RoomName>,
      near: ReadonlySet<RoomName>,
      now: number
    ) => {
      for (const name of leg) {
        if (!visiting.has(name) && slots.get(name)?.state === "failed") {
          slots.delete(name)
        }
      }

      visiting = leg

      const due = (name: RoomName) => {
        const slot = slots.get(name)

        return !slot || (slot.state === "failed" && now >= slot.again)
      }

      for (const name of leg) {
        if (due(name)) {
          load(name).catch(reportError)
        }
      }

      if (![...slots.values()].some(({ state }) => state === "loading")) {
        const next = [...near].find(due)

        if (next) {
          load(next).catch(reportError)
        }
      }

      for (const [name, slot] of slots) {
        if (slot.state === "ready" && !near.has(name)) {
          slot.room.release()
        }
      }
    },
  }
}
