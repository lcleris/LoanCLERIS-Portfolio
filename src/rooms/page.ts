import type { Rest } from "./journey"

import { clampRests, positionAt, scrollAt } from "./journey"
import { STOPS } from "./stops"

const stopOf = (id: string) => {
  const section = document.querySelector<HTMLElement>(`#${id}`)
  const copy = section?.querySelector<HTMLElement>("[data-copy]")

  if (!(section && copy)) {
    throw new Error(`No stop for ${id}`)
  }

  return { copy, section }
}

export const createPage = () => {
  const root = document.documentElement
  const stops = STOPS.map(({ id }) => stopOf(id))
  let measured: Rest[] = []
  let height = 0
  let at = 0
  let stale = true

  const rests = () => clampRests(measured, root.scrollHeight - innerHeight)

  const measure = () => {
    const next = stops.map(({ copy, section }) => {
      const start = Math.round(section.getBoundingClientRect().top + scrollY)
      const over = Math.max(0, copy.offsetHeight - innerHeight)

      copy.style.top = `${-over}px`
      section.style.setProperty("--rest", `${copy.offsetHeight}px`)

      return { end: start + over, start }
    })

    const moved = measured.some(
      ({ start }, i) => Math.abs((next[i]?.start ?? start) - start) > 1
    )

    height = root.scrollHeight
    measured = next
    stale = false

    return moved
  }

  return {
    at: () => at,
    copies: stops.map(({ copy }) => copy),
    rests,
    stale: () => {
      stale = true
    },
    sync: () => {
      const measures = stale || height !== root.scrollHeight

      if (measures && measure()) {
        scrollTo({ behavior: "instant", top: scrollAt(at, rests()) })
      }

      at = positionAt(scrollY, rests())

      return measures
    },
  }
}
