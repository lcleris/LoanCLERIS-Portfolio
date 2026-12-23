import { expect, test } from "bun:test"

import { nextLit, shuffled } from "./combination"

const press = (places: readonly number[]) => {
  let lit = 0

  for (const place of places) {
    lit = nextLit(lit, place)
  }

  return lit
}

test("the five posters pressed in order all stay lit", () => {
  expect(press([0, 1, 2, 3, 4])).toBe(5)
})

test("a wrong poster turns the wall off, and the order starts again", () => {
  expect(press([0, 1, 3])).toBe(0)
  expect(press([0, 1, 3, 0])).toBe(1)
})

test("a poster already lit stays lit when it is pressed again", () => {
  expect(press([0, 1, 1, 0])).toBe(2)
})

test("the wall holds every poster once and never starts in the right order", () => {
  expect(shuffled(5, () => 0)).toEqual([4, 3, 2, 1, 0])

  for (let i = 0; i < 500; i += 1) {
    const places = shuffled(5)

    expect(places.toSorted((a, b) => a - b)).toEqual([0, 1, 2, 3, 4])
    expect(places).not.toEqual([0, 1, 2, 3, 4])
  }
})
