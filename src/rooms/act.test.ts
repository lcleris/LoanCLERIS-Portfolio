import type { Act } from "./act"

import { expect, test } from "bun:test"

import { createPlayer } from "./act"

const setUp = () => {
  const seen: number[] = []
  let rests = 0
  let redraws = 0

  const player = createPlayer(() => {
    redraws += 1
  })

  const act = {
    mood: () => ({ away: 1, keys: 1, near: 1, night: 1 }),
    ms: 1000,
    outroAt: 800,
    pose: ({ at }) => {
      seen.push(at)
    },
    rest: () => {
      rests += 1
    },
    stillAt: 300,
  } satisfies Act

  const frame = (now: number, still = false) => {
    player.step(now, still)
    player.pose(1, 0)
  }

  return {
    act,
    frame,
    player,
    redraws: () => redraws,
    rests: () => rests,
    seen,
  }
}

test("an act plays once, then puts the room back", () => {
  const { act, frame, player, redraws, rests, seen } = setUp()

  player.play(act, 5000)
  frame(5400)
  frame(6000)

  expect(redraws()).toBe(2)

  expect(seen).toEqual([400])
  expect(rests()).toBe(1)
  expect(player.playing()).toBeUndefined()
  expect(player.mood(1)).toEqual({ away: 0, keys: 0, near: 0, night: 0 })
})

test("a second act waits for the end of the first", () => {
  const { act, frame, player, seen } = setUp()

  player.play(act, 0)
  frame(500)
  player.play({ ...act }, 500)
  frame(600)

  expect(seen).toEqual([500, 600])
})

test("a cut goes to the end of the act, and never back", () => {
  const { act, frame, player, seen } = setUp()

  player.play(act, 0)
  frame(100)
  player.cut(100)
  frame(150)
  player.cut(160)
  frame(200)

  expect(seen).toEqual([100, 850, 900])
})

test("with less motion an act shows one moment, then the room is back", () => {
  const { act, frame, player, rests, seen } = setUp()

  player.play(act, 0)
  frame(16, true)
  frame(3000, true)
  frame(4000, true)

  expect(seen).toEqual([300, 300])
  expect(rests()).toBe(1)
})

test("the mood fades as the visitor leaves the desk", () => {
  const { act, player } = setUp()

  player.play(act, 0)

  expect(player.mood(0.25).away).toBe(0.25)
})
