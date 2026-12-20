import { describe, expect, test } from "bun:test"

import { confirmsOnRelease, resist } from "./slide"

const TRACK = 400

describe("letting go of the thumb", () => {
  test("copies from 90% of the track, however slowly", () => {
    expect(confirmsOnRelease(360, TRACK, 0)).toBe(true)
    expect(confirmsOnRelease(359, TRACK, 0)).toBe(false)
  })

  test("copies past halfway when flicked at 0.6px/ms or more", () => {
    expect(confirmsOnRelease(201, TRACK, 0.6)).toBe(true)
    expect(confirmsOnRelease(201, TRACK, 0.59)).toBe(false)
  })

  test("springs back from halfway or less, however fast", () => {
    expect(confirmsOnRelease(200, TRACK, 5)).toBe(false)
  })

  test("springs back when flicked towards the start", () => {
    expect(confirmsOnRelease(300, TRACK, -2)).toBe(false)
  })

  test("copies nothing on a track that has no length yet", () => {
    expect(confirmsOnRelease(0, 0, 0)).toBe(false)
  })
})

describe("dragging the thumb", () => {
  test("follows the pointer 1:1 on the track", () => {
    expect(resist(0, TRACK)).toBe(0)
    expect(resist(137, TRACK)).toBe(137)
    expect(resist(TRACK, TRACK)).toBe(TRACK)
  })

  test("moves at 20% of the pointer past either end", () => {
    expect(resist(TRACK + 30, TRACK)).toBe(TRACK + 6)
    expect(resist(-30, TRACK)).toBe(-6)
  })

  test("never shows more than 12px past either end", () => {
    expect(resist(TRACK + 900, TRACK)).toBe(TRACK + 12)
    expect(resist(-900, TRACK)).toBe(-12)
  })
})
