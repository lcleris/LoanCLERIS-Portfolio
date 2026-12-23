import { expect, test } from "bun:test"

import {
  clampRests,
  copyOpacity,
  copyShift,
  ease,
  legAt,
  nextEdge,
  positionAt,
  roomChange,
  scrollAt,
  spring,
} from "./journey"

// The second text is 300 px taller than the window: it rests from its start to its end.
const RESTS = [
  { end: 0, start: 0 },
  { end: 2200, start: 1900 },
  { end: 3800, start: 3800 },
  { end: 4700, start: 4700 },
]

test("the position follows the scroll from stop to stop", () => {
  expect(positionAt(0, RESTS)).toBe(0)
  expect(positionAt(950, RESTS)).toBe(0.5)
  expect(positionAt(1900, RESTS)).toBe(1)
  expect(positionAt(4250, RESTS)).toBe(2.5)
  expect(positionAt(9999, RESTS)).toBe(3)
  expect(positionAt(-50, RESTS)).toBe(0)
})

test("a tall text stays at its stop until its end is in the window", () => {
  expect(positionAt(2050, RESTS)).toBe(1)
  expect(positionAt(2200, RESTS)).toBe(1)
  expect(positionAt(3000, RESTS)).toBe(1.5)
})

test("a position gives back the scroll that has it", () => {
  for (let position = 0; position <= 3; position += 0.125) {
    expect(positionAt(scrollAt(position, RESTS), RESTS)).toBeCloseTo(position)
  }

  expect(scrollAt(1, RESTS)).toBe(1900)
  expect(scrollAt(1.5, RESTS)).toBe(3000)
})

test("the last stop is reached where the page cannot scroll any further", () => {
  // The bar of the phone folded: the window grew, and the page ends 80 px early.
  const rests = clampRests(RESTS, 4620)

  expect(positionAt(4620, rests)).toBe(3)
  expect(scrollAt(3, rests)).toBe(4620)
  expect(positionAt(4210, rests)).toBe(2.5)
})

test("paging goes to the next or previous start or end of a rest", () => {
  expect(nextEdge(0, RESTS, 1)).toBe(1900)
  expect(nextEdge(1900, RESTS, 1)).toBe(2200)
  expect(nextEdge(3000, RESTS, 1)).toBe(3800)
  expect(nextEdge(3800, RESTS, -1)).toBe(2200)
  expect(nextEdge(2200.4, RESTS, -1)).toBe(1900)
  expect(nextEdge(4700, RESTS, 1)).toBeUndefined()
  expect(nextEdge(0, RESTS, -1)).toBeUndefined()
})

// The part of a gap still open after half a second of frames.
const left = (hz: number) => {
  let gap = 1

  for (let frame = 0; frame < hz / 2; frame += 1) {
    gap -= gap * ease(0.11, 1000 / hz)
  }

  return gap
}

test("smoothing takes the same time on a 60 Hz and on a 120 Hz screen", () => {
  expect(left(60)).toBeCloseTo(0.89 ** 30, 10)
  expect(left(120)).toBeCloseTo(left(60), 10)
  expect(ease(0.11, 5000)).toBe(ease(0.11, 100))
})

test("one text at a time is readable, and each one is at its own stop", () => {
  for (let i = 0; i < RESTS.length; i += 1) {
    expect(copyOpacity(i, legAt(i, RESTS.length))).toBe(1)
  }

  for (let position = 0; position <= 3; position += 0.01) {
    const leg = legAt(position, RESTS.length)
    const seen = RESTS.filter((_, i) => copyOpacity(i, leg) > 0)

    expect(seen.length).toBeLessThan(2)
  }
})

test("a text goes the way of the page, and the way back takes as long", () => {
  const leg = { from: 1, to: 2, way: 0.3 }
  const back = { from: 2, to: 1, way: 0.3 }

  expect(copyShift(1, leg)).toBeLessThan(0)
  expect(copyShift(2, leg)).toBe(1)
  expect(copyShift(1, back)).toBe(-1)
  expect(copyShift(2, back)).toBeGreaterThan(0)
  expect(copyShift(1, legAt(1, RESTS.length))).toBeCloseTo(0)
  expect(copyShift(3, legAt(3, RESTS.length))).toBe(0)

  for (let way = 0; way <= 1; way += 0.05) {
    expect(copyOpacity(1, { ...leg, way })).toBeCloseTo(
      copyOpacity(2, { ...leg, way: 1 - way })
    )
  }
})

test("a room is whole at rest, and gone before the next one lands", () => {
  expect(roomChange(0)).toEqual({
    change: 0,
    fall: 0,
    go: 0,
    land: 0,
    rise: 0,
    turn: 0,
  })
  expect(roomChange(1)).toEqual({
    change: 1,
    fall: 1,
    go: 1,
    land: 1,
    rise: 1,
    turn: 1,
  })

  for (let way = 0; way <= 1; way += 0.01) {
    const { go, land } = roomChange(way)

    expect(land === 0 || go === 1).toBe(true)
  }
})

const afterFlight = (ms: number) => {
  let out = { at: 0, speed: 0 }

  for (let time = 0; time < 200; time += ms) {
    out = spring(out, 1, ms)
  }

  return out.at
}

test("a poster takes the same path at any frame rate", () => {
  expect(afterFlight(10)).toBeCloseTo(afterFlight(5), 5)
})

test("a poster sent back halfway returns to the wall and never passes it", () => {
  let out = { at: 0, speed: 0 }
  const path: number[] = []

  for (let i = 0; i < 200; i += 1) {
    out = spring(out, Number(i < 12), 16)
    path.push(out.at)
  }

  expect(Math.max(...path)).toBeGreaterThan(0.3)
  expect(Math.min(...path)).toBeGreaterThanOrEqual(0)
  expect(out).toEqual({ at: 0, speed: 0 })
})
