import { expect, test } from "bun:test"

import { createShelf } from "./shelf"

const asked: string[] = []

const offline = async (name: string) => {
  asked.push(name)
  await Bun.sleep(0)
  throw new Error("offline")
}

const times = () => asked.filter((name) => name === "desk").length

test("a room that failed is asked again after 5 s, or on the next visit", async () => {
  const reported: Error[] = []

  globalThis.reportError = (error: Error) => {
    reported.push(error)
  }

  const shelf = createShelf(offline)
  const near = new Set(["desk", "vertuoza"] as const)

  const frame = async (here: "desk" | "vertuoza", after = 0) => {
    shelf.update(new Set([here]), near, performance.now() + after)
    await Bun.sleep(5)
  }

  await frame("desk")
  await frame("desk", 4000)

  expect(times()).toBe(1)

  await frame("desk", 5100)

  expect(times()).toBe(2)

  await frame("vertuoza")

  expect(times()).toBe(2)

  await frame("desk")

  expect(times()).toBe(3)
  expect(reported).toHaveLength(asked.length)
})
