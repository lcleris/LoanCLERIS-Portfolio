import { expect, test } from "bun:test"

import { cn } from "./cn"

test("a type size of the design tokens stays next to a colour", () => {
  expect(cn("text-lead", "text-foreground")).toBe("text-lead text-foreground")
})

test("the last of two type sizes wins", () => {
  expect(cn("text-small", { "text-lead": true })).toBe("text-lead")
})
