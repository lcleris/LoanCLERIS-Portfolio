import type { Figure } from "./keys"
import type { Shot } from "./stops"
import type { Object3D } from "three"

interface Mood {
  // How far the room has fallen away, with only the chair left.
  away: number
  // How far the camera has gone from the desk to the shot of the act.
  near: number
  night: number
  // How far the 96 keys have gone from the keyboard to the figure of the act.
  keys: number
}

export interface Moment {
  // 1 at the desk, and 0 once the page has left for the next room.
  here: number
  // Milliseconds since the act began.
  at: number
  // Seconds, for what turns without an end.
  time: number
  // During a recall, at holds the instant the toy started home.
  returning?: number
}

export interface Act {
  ms: number
  // The moment shown to a visitor who asked for less motion.
  stillAt: number
  // Where a click or Escape takes an act that can be cut short.
  outroAt?: number
  // Before this moment the act is still being set up, and cannot be cut.
  readyAt?: number
  recall?: { target: Object3D; ms: number }
  shot?: Shot
  figure?: Figure
  mood?: (at: number) => Mood
  // Runs after the room has taken its own pose, in each frame.
  pose: (moment: Moment) => void
  // Puts back every part the act has moved, and hides what it added.
  rest: () => void
}

const STILL_MS = 4000
const DAY: Mood = { away: 0, keys: 0, near: 0, night: 0 }

interface Playing {
  act: Act
  at: number
  startedAt: number
  instant: boolean
  caughtAt?: number
  returning: number
}

export const createPlayer = (redraw: () => void) => {
  let playing: Playing | undefined

  const stop = () => {
    playing?.act.rest()
    playing = undefined
    redraw()
  }

  return {
    cut: (now: number, explicit = false) => {
      if (!playing) {
        return
      }

      const { act, at } = playing
      const { outroAt = 0, readyAt = 0 } = act

      if (act.recall && explicit) {
        playing.caughtAt ??= now
      }

      if (at >= readyAt && at < outroAt) {
        playing.startedAt = now - outroAt
      }
    },
    mood: (here: number) => {
      const { away, keys, near, night } = playing?.act.mood?.(playing.at) ?? DAY

      return {
        away: away * here,
        keys: keys * here,
        near: near * here,
        night: night * here,
      } satisfies Mood
    },
    play: (act: Act, now: number, instant = false) => {
      if (!playing) {
        playing = { act, at: 0, instant, returning: 0, startedAt: now }
        redraw()
      }
    },
    playing: () => playing?.act,
    pose: (here: number, time: number) => {
      playing?.act.pose({
        at: playing.at,
        here,
        returning: playing.returning,
        time,
      })
    },
    step: (now: number, still: boolean) => {
      if (!playing) {
        return
      }

      const { act, caughtAt, instant, startedAt } = playing
      const spent = now - startedAt
      const paused = still || instant

      if (
        spent >= (paused ? STILL_MS : act.ms) ||
        (paused && caughtAt !== undefined)
      ) {
        stop()

        return
      }

      if (paused) {
        if (playing.at !== act.stillAt) {
          playing.at = act.stillAt
          redraw()
        }

        return
      }

      const homeAt = act.ms - (act.recall?.ms ?? 0)

      if (caughtAt === undefined) {
        playing.at = Math.min(spent, homeAt)
      }

      if (act.recall) {
        const start = Math.min(caughtAt ?? Infinity, startedAt + homeAt)
        playing.returning = Math.max(0, now - start) / act.recall.ms

        if (playing.returning >= 1) {
          stop()
        }
      }
    },
    stop,
  }
}
