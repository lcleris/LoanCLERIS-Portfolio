import type { Mark, Stroke } from "./branch-shapes"
import type { RefObject } from "react"

import { useEffect, useRef } from "react"

import { petalPath } from "../../petals/petal-path"
import { growBranch } from "./branch-shapes"

const SEED = 11
const TAU = Math.PI * 2
const MAX_DPR = 2

// Blossoms keep this share of the clear block's width away from its centre.
const CLEAR_REACH = 0.55 * 0.74

const readInk = () => {
  const tokens = getComputedStyle(document.documentElement)
  const read = (name: string) => tokens.getPropertyValue(name).trim()

  return {
    branch: read("--branch"),
    heart: read("--sakura-foreground"),
    pink: read("--sakura"),
  }
}

// The disc around the showpiece, in canvas pixels, where no blossom is drawn.
const clearZone = (box: DOMRect, clear: HTMLElement | null) => {
  if (clear === null) {
    return null
  }

  const m = clear.getBoundingClientRect()

  return {
    r: m.width * CLEAR_REACH,
    x: m.left - box.left + m.width / 2,
    y: m.top - box.top + m.height * 0.4,
  }
}

type Ink = ReturnType<typeof readInk>

type Zone = NonNullable<ReturnType<typeof clearZone>>

const drawStrokes = (
  g: CanvasRenderingContext2D,
  strokes: Stroke[],
  color: string
) => {
  g.strokeStyle = color
  g.lineCap = "round"

  for (const s of strokes) {
    g.lineWidth = s.width
    g.beginPath()
    g.moveTo(s.x0, s.y0)
    g.lineTo(s.x1, s.y1)
    g.stroke()
  }
}

const drawFlower = (
  g: CanvasRenderingContext2D,
  flower: Extract<Mark, { kind: "flower" }>,
  ink: Ink
) => {
  g.save()
  g.translate(flower.x, flower.y)
  g.rotate(flower.rot)
  g.globalAlpha = flower.alpha
  g.fillStyle = ink.pink

  for (let k = 0; k < 5; k += 1) {
    g.rotate(TAU / 5)
    petalPath(g, flower.r)
    g.fill()
  }

  g.globalAlpha = flower.alpha * 0.45
  g.fillStyle = ink.heart
  g.beginPath()
  g.arc(0, 0, flower.r * 0.16, 0, TAU)
  g.fill()
  g.restore()
}

const drawBud = (
  g: CanvasRenderingContext2D,
  bud: Extract<Mark, { kind: "bud" }>,
  ink: Ink
) => {
  g.globalAlpha = 1
  g.fillStyle = ink.pink
  g.beginPath()
  g.arc(bud.x, bud.y, bud.r, 0, TAU)
  g.fill()
}

const inZone = (zone: Zone | null, x: number, y: number) =>
  zone !== null && Math.hypot(x - zone.x, y - zone.y) <= zone.r

const drawMarks = (
  g: CanvasRenderingContext2D,
  marks: Mark[],
  zone: Zone | null,
  ink: Ink
) => {
  for (const mark of marks) {
    if (mark.kind === "bud") {
      drawBud(g, mark, ink)
    } else if (!inZone(zone, mark.x, mark.y)) {
      drawFlower(g, mark, ink)
    }
  }
}

const paintBranch = (canvas: HTMLCanvasElement, clear: HTMLElement | null) => {
  const box = canvas.getBoundingClientRect()
  const g = canvas.getContext("2d")

  if (box.width === 0 || g === null) {
    return
  }

  const dpr = Math.min(devicePixelRatio || 1, MAX_DPR)
  canvas.width = box.width * dpr
  canvas.height = box.height * dpr
  g.scale(dpr, dpr)

  const ink = readInk()
  const { marks, strokes } = growBranch(box.width, box.height, SEED)
  drawStrokes(g, strokes, ink.branch)
  drawMarks(g, marks, clearZone(box, clear), ink)
}

// Redraws on what moves the blossoms or the ink: the window, the block to keep clear (a font
// that loads moves it), the theme set on the page and the theme the OS asks for.
const watchBranch = (
  canvas: HTMLCanvasElement,
  clearRef: RefObject<HTMLElement | null>
) => {
  const redraw = () => {
    paintBranch(canvas, clearRef.current)
  }

  const dark = matchMedia("(prefers-color-scheme: dark)")
  const theme = new MutationObserver(redraw)
  const sizes = new ResizeObserver(redraw)

  theme.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
    attributes: true,
  })

  if (clearRef.current !== null) {
    sizes.observe(clearRef.current)
  }

  dark.addEventListener("change", redraw)
  document.fonts.addEventListener("loadingdone", redraw)
  addEventListener("resize", redraw)
  redraw()

  return () => {
    theme.disconnect()
    sizes.disconnect()
    dark.removeEventListener("change", redraw)
    document.fonts.removeEventListener("loadingdone", redraw)
    removeEventListener("resize", redraw)
  }
}

export const SakuraBranch = ({
  clear,
}: {
  clear: RefObject<HTMLElement | null>
}) => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current

    return canvas ? watchBranch(canvas, clear) : undefined
  }, [clear])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 h-26 w-full fade-load wide:h-3/5 wide:max-h-120 wide:w-7/10 wide:max-w-232 max-wide:mask-linear-180 max-wide:mask-linear-from-55%"
    />
  )
}
