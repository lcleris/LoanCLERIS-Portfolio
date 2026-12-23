import { expect, test } from "bun:test"

import { STOPS, turnsRoom } from "./stops"

test("the scene turns between two panels, never between two jobs", () => {
  const turns = STOPS.slice(1).flatMap(({ id }, i) =>
    turnsRoom({ from: i, to: i + 1 }) ? id : []
  )

  expect(turns).toEqual(["vertuoza", "kitchen", "stack", "contact"])
})
