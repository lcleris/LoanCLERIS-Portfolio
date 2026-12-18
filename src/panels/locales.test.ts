import { expect, test } from "bun:test"

import { Glob } from "bun"

// Paraglide compiles a message with no French text and shows the English one on `/fr`.
// PRODUCT.md, principle 4: nothing ships in one language only.
//
// The keys are read as text: a message file is one flat object, and oxfmt puts each of its keys
// on its own line behind two spaces.
const keysOf = async (path: string) => {
  const text = await Bun.file(path).text()

  return [...text.matchAll(/^ {2}"(?<key>[^"]+)":/gmu)]
    .flatMap((match) => match.groups?.key ?? [])
    .toSorted((a, b) => a.localeCompare(b))
}

test("every panel message exists in English and in French", async () => {
  const english = await Array.fromAsync(
    new Glob("src/panels/*/en.json").scan(".")
  )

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
