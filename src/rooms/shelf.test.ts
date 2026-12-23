import type { RoomName } from "./stops"

import { expect, test } from "bun:test"

import { Group } from "three"

import { createShelf } from "./shelf"

const asked: string[] = []

const offline = async (name: string) => {
  asked.push(name)
  await Bun.sleep(0)
  throw new Error("offline")
}

const times = () => asked.filter((name) => name === "desk").length

test("the rooms around wait for the end of a change, and one left behind is filled again", async () => {
  const calls: string[] = []
  const group = new Group()

  const shelf = createShelf(async (name) => {
    calls.push(`build ${name}`)
    await Bun.sleep(0)

    return {
      room: {
        fill: async () => {
          calls.push(`fill ${name}`)
          await Bun.sleep(0)
        },
        group,
        part: () => group,
        release: () => {
          calls.push(`release ${name}`)
        },
        stand: () => {},
        tint: () => {},
      },
    }
  })

  const frame = async (here: RoomName, near: RoomName[] | null) => {
    shelf.update(new Set([here]), near && new Set(near), performance.now())
    await Bun.sleep(5)
  }

  await frame("desk", null)
  await frame("desk", ["desk", "vertuoza"])
  await frame("vertuoza", null)

  expect(calls).toEqual(["build desk", "build vertuoza"])

  await frame("vertuoza", ["vertuoza"])
  await frame("desk", null)

  expect(calls.slice(2)).toEqual(["release desk", "fill desk"])
  expect(shelf.ready().map(([name]) => name)).toContain("desk")
})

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
