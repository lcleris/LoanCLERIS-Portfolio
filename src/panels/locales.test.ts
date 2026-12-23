import { expect, test } from "bun:test"

import { Glob } from "bun"

const keysOf = async (path: string) => {
  const messages: unknown = await Bun.file(path).json()

  return Object.keys(messages ?? {}).toSorted((a, b) => a.localeCompare(b))
}

test("every message exists in English and in French", async () => {
  const english = await Array.fromAsync(new Glob("src/**/en.json").scan("."))

  const pairs = await Promise.all(
    english.map(async (path) => ({
      en: await keysOf(path),
      fr: await keysOf(path.replace(/en\.json$/u, "fr.json")),
    }))
  )

  expect(pairs.length).toBeGreaterThan(0)

  for (const pair of pairs) {
    expect(pair.en.length).toBeGreaterThan(1)
    expect(pair.fr).toEqual(pair.en)
  }
})
