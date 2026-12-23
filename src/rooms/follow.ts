import type { Rest } from "./journey"

import { clamp, gapShare, legAt, mix, positionAt, seg } from "./journey"
import { STOPS } from "./stops"

const JUMP_MS = 2100
const SCROLL_RESTORE_MS = 600

const JUMP_FROM_STOPS = 1.5

const NEAR_STOPS = 0.1

const RETARGET_UNTIL = 0.2

const paceOf = (gap: number, position: number, ms: number) => {
  const near = Math.abs(position - Math.round(position)) < NEAR_STOPS

  const most = near
    ? NEAR_STOPS
    : (Math.max(1, Math.abs(gap)) * clamp(ms, 0, 100)) / JUMP_MS

  return clamp(gap * gapShare(0.11, ms), -most, most)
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

      if (still || now - born < SCROLL_RESTORE_MS) {
        position = still ? Math.round(goal) : goal
        leg = legAt(position, STOPS.length)

        return
      }

      if (jump === null && Math.abs(goal - position) > JUMP_FROM_STOPS) {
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

        if (run < RETARGET_UNTIL && Math.round(goal) !== jump.from) {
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
