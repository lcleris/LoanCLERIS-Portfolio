export const clamp = (x: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, x))

export const seg = (x: number, from: number, to: number) =>
  clamp((x - from) / (to - from))

export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const smooth = (t: number) => t * t * (3 - 2 * t)

export const heavy = (t: number) =>
  t < 0.5 ? 16 * t ** 5 : 1 - (2 - 2 * t) ** 5 / 2

export const land = (t: number) =>
  t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2

export const noise = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43_758.5453

  return x - Math.floor(x)
}

/** The scroll offsets between which a stop is at rest, its text readable from top to end. */
export interface Rest {
  start: number
  end: number
}

/** `last` is the last scroll offset of the page: no stop can rest past it. */
export const clampRests = (rests: readonly Rest[], last: number) =>
  rests.map(
    ({ end, start }) =>
      ({
        end: Math.min(end, last),
        start: Math.min(start, last),
      }) satisfies Rest
  )

export const positionAt = (scroll: number, rests: readonly Rest[]) => {
  const i = rests.findLastIndex(({ start }) => scroll >= start)
  const rest = rests[i]
  const next = rests[i + 1]

  if (!rest) {
    return 0
  }

  return scroll <= rest.end || !next ? i : i + seg(scroll, rest.end, next.start)
}

export const scrollAt = (position: number, rests: readonly Rest[]) => {
  const i = clamp(Math.floor(position), 0, rests.length - 1)
  const rest = rests[i]
  const next = rests[i + 1]

  if (!rest) {
    return 0
  }

  return position > i && next
    ? mix(rest.end, next.start, clamp(position - i))
    : rest.start
}

export const nextEdge = (scroll: number, rests: readonly Rest[], way: 1 | -1) =>
  rests
    .flatMap(({ end, start }) => [start, end])
    .toSorted((a, b) => (a - b) * way)
    .find((edge) => (edge - scroll) * way > 1)

/**
 * The part of a gap to close in a frame of `ms`, when a 60 Hz frame closes `rate` of it.
 * A frame counts for 100 ms at most: a tab that comes back does not leap.
 */
export const ease = (rate: number, ms: number) =>
  1 - (1 - rate) ** ((clamp(ms, 0, 100) * 60) / 1000)

/**
 * A spring that never overshoots, solved for the time passed: any frame rate draws the same
 * path, and a new `to` halfway keeps the speed.
 */
export const spring = (
  { at, speed }: { at: number; speed: number },
  to: number,
  ms: number
) => {
  const stiff = 9.5
  const time = clamp(ms, 0, 100) / 1000
  const pull = speed + stiff * (at - to)
  const left = Math.exp(-stiff * time)
  const next = to + (at - to + pull * time) * left

  return Math.abs(next - to) < 0.0005 && Math.abs(speed) < 0.01
    ? { at: to, speed: 0 }
    : { at: next, speed: (speed - stiff * pull * time) * left }
}

export interface Leg {
  from: number
  to: number
  way: number
}

export const legAt = (position: number, stops: number) => {
  const from = clamp(Math.floor(position), 0, stops - 1)

  return {
    from,
    to: Math.min(from + 1, stops - 1),
    way: position - from,
  } satisfies Leg
}

/**
 * A text leaves while its room comes apart, and the next one comes with the walls of its own.
 * The way back is the same change played backwards, so the two halves mirror each other.
 */
export const copyOpacity = (index: number, { from, to, way }: Leg) => {
  if (index === from) {
    return from === to ? 1 : 1 - smooth(seg(way, 0.14, 0.4))
  }

  return index === to ? smooth(seg(way, 0.6, 0.86)) : 0
}

/** How far a text is from its place, from -1 (above) to 1 (below): it goes the way of the page. */
export const copyShift = (index: number, leg: Leg) => {
  const { from, to } = leg

  if (from === to || !(index === from || index === to)) {
    return 0
  }

  const away = 1 - copyOpacity(index, leg)

  return (index === from ? -away : away) * Math.sign(to - from)
}

export const roomChange = (way: number) => {
  const change = seg(way, 0.16, 0.92)

  return {
    change,
    fall: heavy(seg(change, 0.32, 0.56)),
    go: seg(change, 0.08, 0.44),
    land: seg(change, 0.6, 0.98),
    rise: heavy(seg(change, 0.48, 0.7)),
    turn: heavy(seg(change, 0.22, 0.82)),
  }
}
