import { expect, test } from "bun:test"

import { outlineOf } from "./overlay"

test("the outline keeps the corners and leaves out what is inside", () => {
  const corners = [
    [0, 5],
    [5, 0],
    [10, 5],
    [5, 10],
  ] as const

  const outline = outlineOf([[5, 5], ...corners, [4, 6]])

  expect(outline).toHaveLength(4)
  expect(new Set(outline)).toEqual(new Set(corners))
})
