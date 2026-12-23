import { expect, test } from "bun:test"

import { CAR, LAMPS, pointsOf } from "./drive-car"
import { onRoad } from "./drive-road"
import { WHEEL } from "./drive-wheel"
import { KEYS, makePose, poseKey } from "./keys"

test("the steering wheel takes the 96 keys and stays together when it turns", () => {
  const pose = makePose()

  expect(WHEEL.poses.length).toBe(KEYS)

  for (const time of [0, 1.7, 9]) {
    const heights = WHEEL.poses.map((_, i) => {
      poseKey(WHEEL, i, time, false, pose)

      return pose.place.y
    })

    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(0.65)
  }
})

test("every tube of the car is a line inside the picture, drawn within the drawing", () => {
  for (const { d, from, to } of [...CAR, ...LAMPS]) {
    const points = pointsOf(d)

    expect(points.length).toBeGreaterThan(1)
    expect(from).toBeLessThan(to)
    expect(to).toBeLessThanOrEqual(1)

    for (const { x, y } of points) {
      expect(x).toBeWithin(20, 1890)
      expect(y).toBeWithin(30, 860)
    }
  }
})

test("the road goes under the two wheels of the picture", () => {
  const front = onRoad(0, 0, 0)
  const rear = onRoad(2.86, 0, 0)

  expect(front.x).toBeCloseTo(1085, -1)
  expect(front.y).toBeCloseTo(848, -1)
  expect(rear.x).toBeCloseTo(1766, -1)
  expect(rear.y).toBeCloseTo(745, -1)
})
