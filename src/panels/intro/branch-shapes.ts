// The shapes of the sakura branch. Pure: the same size and seed give the same shapes, and no
// canvas is touched. The prototype fixes every constant here. Each `next()` call sits in the
// order the prototype makes it, so a seed gives the same branch.

export interface Stroke {
  width: number
  x0: number
  x1: number
  y0: number
  y1: number
}

export type Mark =
  | {
      alpha: number
      kind: "flower"
      r: number
      rot: number
      x: number
      y: number
    }
  | { kind: "bud"; r: number; x: number; y: number }

interface Limb {
  angle: number
  depth: number
  len: number
  width: number
  x: number
  y: number
}

interface Grower {
  next: () => number
  spots: [number, number][]
  strokes: Stroke[]
  unit: number
}

const WORD = 2 ** 32

const wrap = (n: number) => ((n % WORD) + WORD) % WORD

const shiftRight = (n: number, bits: number) => Math.floor(n / 2 ** bits)

// Two 32-bit words, combined bit by bit with `rule`. The lint bans bitwise operators, and this
// keeps the arithmetic of Mulberry32 exact.
const combine = (
  a: number,
  b: number,
  rule: (x: number, y: number) => number
) => {
  let out = 0

  for (let bit = 0; bit < 32; bit += 1) {
    out += rule(shiftRight(a, bit) % 2, shiftRight(b, bit) % 2) * 2 ** bit
  }

  return out
}

const xor = (a: number, b: number) => combine(a, b, (x, y) => (x + y) % 2)

const or = (a: number, b: number) => combine(a, b, Math.max)

const times = (a: number, b: number) => wrap(Math.imul(a, b))

// Mulberry32, as the prototype writes it with `|`, `^` and `>>>`.
const rng = (seed: number) => {
  let s = wrap(seed)

  return () => {
    s = wrap(s + 0x6d_2b_79_f5)
    let t = times(xor(s, shiftRight(s, 15)), or(1, s))
    t = xor(wrap(t + times(xor(t, shiftRight(t, 7)), or(61, t))), t)

    return xor(t, shiftRight(t, 14)) / WORD
  }
}

const growLimb = (g: Grower, limb: Limb) => {
  const { depth, len, width } = limb
  let { angle, x, y } = limb
  const n = Math.max(3, Math.round(len / (30 * g.unit)))
  const seg = len / n
  const curl = (g.next() - 0.5) * 0.5

  for (let i = 0; i < n; i += 1) {
    angle += curl / n + (g.next() - 0.5) * 0.16
    const nx = x + Math.cos(angle) * seg
    const ny = y + Math.sin(angle) * seg
    g.strokes.push({
      width: Math.max(0.9, width * (1 - (i / n) * 0.4)),
      x0: x,
      x1: nx,
      y0: y,
      y1: ny,
    })
    x = nx
    y = ny

    if (g.next() < (depth < 2 ? 0.62 : 0.14)) {
      g.spots.push([x, y])
    }

    if (depth > 0 && i > 0 && i < n - 1 && g.next() < 0.26) {
      growLimb(g, {
        angle: angle + (g.next() < 0.62 ? -1 : 1) * (0.4 + g.next() * 0.5),
        depth: depth - 1,
        len: len * (0.28 + g.next() * 0.25),
        width: width * 0.5,
        x,
        y,
      })
    }
  }

  g.spots.push([x, y])

  if (depth > 0) {
    growLimb(g, {
      angle: angle + (g.next() - 0.5) * 0.5,
      depth: depth - 1,
      len: len * 0.5,
      width: width * 0.55,
      x,
      y,
    })
  }
}

// Two to four blossoms around a spot, then sometimes a bud.
const bloom = (g: Grower, [x, y]: [number, number], marks: Mark[]) => {
  const { unit } = g
  const count = 2 + Math.floor(g.next() * 3)

  for (let k = 0; k < count; k += 1) {
    const fx = x + (g.next() - 0.5) * 26 * unit
    const fy = y + (g.next() - 0.5) * 26 * unit
    const r = (4.5 + g.next() * 6) * unit
    const rot = g.next() * 6.28
    const alpha = 0.7 + g.next() * 0.3
    marks.push({ alpha, kind: "flower", r, rot, x: fx, y: fy })
  }

  if (g.next() < 0.45) {
    const bx = x + (g.next() - 0.5) * 34 * unit
    const by = y + (g.next() - 0.5) * 34 * unit
    const r = (1.6 + g.next() * 1.4) * unit
    marks.push({ kind: "bud", r, x: bx, y: by })
  }
}

// `width` and `height` are the canvas in CSS pixels. The main limb enters from the right edge.
export const growBranch = (width: number, height: number, seed: number) => {
  const unit = Math.max(0.55, Math.min(width, height) / 620)
  const g: Grower = { next: rng(seed), spots: [], strokes: [], unit }
  const marks: Mark[] = []

  growLimb(g, {
    angle: Math.PI * 0.96,
    depth: 3,
    len: width * 0.56,
    width: 8 * unit,
    x: width * 1.03,
    y: height * 0.07,
  })
  growLimb(g, {
    angle: Math.PI * 0.7,
    depth: 2,
    len: height * 0.3,
    width: 5 * unit,
    x: width * 0.7,
    y: -12,
  })

  for (const spot of g.spots) {
    bloom(g, spot, marks)
  }

  return { marks, strokes: g.strokes }
}
