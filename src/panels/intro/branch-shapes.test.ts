import { describe, expect, test } from "bun:test"

import { growBranch } from "./branch-shapes"

describe("the sakura branch", () => {
  test("a seed draws the same shapes twice", () => {
    expect(growBranch(896, 480, 11)).toEqual(growBranch(896, 480, 11))
  })

  test("another seed draws another branch", () => {
    expect(growBranch(896, 480, 12)).not.toEqual(growBranch(896, 480, 11))
  })

  test("seed 11 at 896 by 480 is the branch the prototype draws", () => {
    const { marks, strokes } = growBranch(896, 480, 11)

    expect(strokes).toHaveLength(220)
    expect(marks.filter((mark) => mark.kind === "flower")).toHaveLength(473)
    expect(marks.filter((mark) => mark.kind === "bud")).toHaveLength(68)
  })
})
