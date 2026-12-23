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

  // The last offset is read each time: the bar of a phone folds without a layout change.
  const rests = () => clampRests(measured, root.scrollHeight - innerHeight)

  // Returns whether a stop moved. A folding bar fires `resize` and moves none, and on iOS a
  // scroll set then would stop the fling.
  const measure = () => {
    const next = stops.map(({ copy, section }) => {
      const start = Math.round(section.getBoundingClientRect().top + scrollY)
      const over = Math.max(0, copy.offsetHeight - innerHeight)

      // A text taller than the window scrolls to its end, then stays.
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
    /**
     * Call once per frame, before anything reads the scroll. It measures again when the page
     * changed, and puts the visitor back where the last frame saw them: by now the browser may
     * have clamped or anchored the scroll. Returns whether it measured.
     */
    read: () => {
      const measures = stale || height !== root.scrollHeight

      if (measures && measure()) {
        scrollTo({ behavior: "instant", top: scrollAt(at, rests()) })
      }

      at = positionAt(scrollY, rests())

      return measures
    },
    rests,
    stale: () => {
      stale = true
    },
  }
}
