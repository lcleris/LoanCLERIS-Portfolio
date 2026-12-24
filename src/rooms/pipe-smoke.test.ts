import { expect, test } from "bun:test"

import { Group, InstancedMesh, Texture } from "three"

import { createPipeSmoke } from "./pipe-smoke"

const pipe = () => {
  const bowl = new Group()
  const draw = createPipeSmoke(bowl, new Texture())

  const visible = () =>
    bowl.children.filter(
      (child): child is InstancedMesh =>
        child instanceof InstancedMesh && child.visible
    )

  return { draw, visible }
}

test("smoke starts at the pipe only after landing and resets on departure", () => {
  const { draw, visible } = pipe()

  expect(visible()).toHaveLength(0)
  draw(30, 0.6)
  expect(visible()).toHaveLength(0)
  draw(31, 1)
  draw(35, 1)
  expect(visible()).toHaveLength(2)
  draw(36, 0.4)
  expect(visible()).toHaveLength(0)
  draw(80, 1)
  expect(visible()).toHaveLength(1)
  expect(visible()[0]?.position.y).toBeLessThan(0.1)
})

test("one ring in four spreads wings and flies further than the others", () => {
  const { draw, visible } = pipe()

  draw(0, 1)

  const reaches = Array.from({ length: 8 }, (_, i) => {
    draw(3.55 + i * 2.6, 1)

    const [, older] = visible()

    if (!older) {
      throw new Error("Missing the older puff")
    }

    expect(older.instanceMatrix.array.every(Number.isFinite)).toBe(true)
    older.computeBoundingBox()

    return (older.boundingBox?.max.x ?? 0) + older.position.x > 1
  })

  expect(reaches).toEqual([
    false,
    true,
    false,
    false,
    false,
    true,
    false,
    false,
  ])
})
