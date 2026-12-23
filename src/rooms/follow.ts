import type { Rest } from "./journey"

import { clamp, ease, legAt, mix, positionAt, seg } from "./journey"
import { STOPS } from "./stops"

const JUMP_MS = 2100

/** Further than this, the scene goes straight there. */
const JUMP = 1.5

/** This close to a stop only the text and the camera move. */
const NEAR = 0.1

/** The browser may glide to where it jumps: until this part of a jump, its end can still change. */
const AIM = 0.2

/**
 * The page glides to a stop faster than the rooms can change: a change takes its whole time,
 * and less when the next stop is asked for before the end.
 */
const paceOf = (gap: number, position: number, ms: number) => {
  const near = Math.abs(position - Math.round(position)) < NEAR

  const most = near
    ? NEAR
    : (Math.max(1, Math.abs(gap)) * clamp(ms, 0, 100)) / JUMP_MS

  return clamp(gap * ease(0.11, ms), -most, most)
}

export const followPage = (rests: () => readonly Rest[]) => {
  const read = () => positionAt(scrollY, rests())
  const born = performance.now()
  let position = read()
  let goal = position

  let jump: { from: number; start: number; to: number; way: number } | null =
    null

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
          jump = {
            from,
            start: now,
            to,
            way: clamp(Math.abs(position - from), 0.08),
          }
        }
      }

      if (jump) {
        const run = seg(now, jump.start, jump.start + JUMP_MS)

        if (run < AIM && Math.round(goal) !== jump.from) {
          jump.to = Math.round(goal)
        }

        leg = { from: jump.from, to: jump.to, way: mix(jump.way, 1, run) }

        if (run < 1) {
          return
        }

        position = jump.to
        jump = null
      }

      position += paceOf(goal - position, position, ms)

      if (Math.abs(goal - position) < 0.0005) {
        position = goal
      }

      leg = legAt(position, STOPS.length)
    },
  }
}
