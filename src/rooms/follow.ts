import type { Rest } from "./journey"

import { ease, legAt, mix, positionAt, seg } from "./journey"
import { STOPS } from "./stops"

const JUMP_MS = 2100

const JUMP = 0.7

/** The browser may glide to where it jumps: until this part of a jump, its end can still change. */
const AIM = 0.2

export const followPage = (rests: () => readonly Rest[]) => {
  const read = () => positionAt(scrollY, rests())
  const born = performance.now()
  let position = read()
  let goal = position
  let jump: { from: number; start: number; to: number } | null = null
  let leg = legAt(position, STOPS.length)
  let last = born

  return {
    leg: () => leg,
    step: (now: number, still: boolean) => {
      const ms = now - last

      last = now
      goal = read()

      // The browser restores the scroll of a page it reloads: that is not a jump.
      if (still || now - born < 600) {
        position = still ? Math.round(goal) : goal
        leg = legAt(position, STOPS.length)

        return
      }

      if (jump === null && Math.abs(goal - position) > JUMP) {
        const from = Math.round(position)
        const to = Math.round(goal)

        if (from !== to) {
          jump = { from, start: now, to }
        }
      }

      if (jump) {
        const run = seg(now, jump.start, jump.start + JUMP_MS)

        if (run < AIM && Math.round(goal) !== jump.from) {
          jump.to = Math.round(goal)
        }

        leg = { from: jump.from, to: jump.to, way: mix(0.08, 1, run) }

        if (run < 1) {
          return
        }

        position = jump.to
        jump = null
      }

      position += (goal - position) * ease(0.11, ms)

      if (Math.abs(goal - position) < 0.0005) {
        position = goal
      }

      leg = legAt(position, STOPS.length)
    },
  }
}
