import { useEffect, useRef } from "react"

const TAU = Math.PI * 2
const MIN_PETALS = 9
const MAX_PETALS = 22
const PX_PER_PETAL = 70
const MAX_DPR = 2

const rnd = (from: number, to: number) => from + Math.random() * (to - from)

const makePetal = (w: number, h: number, anywhere: boolean) => ({
  a: rnd(0.35, 0.8),
  p: rnd(0, TAU),
  r: rnd(0, TAU),
  s: rnd(4, 9),
  vr: rnd(-0.012, 0.012),
  vx: rnd(-0.35, -0.05),
  vy: rnd(0.3, 0.8),
  x: rnd(-0.1, 1.1) * w,
  y: anywhere ? rnd(0, h) : -20,
})

type Petal = ReturnType<typeof makePetal>

const petalCount = (w: number) =>
  Math.round(Math.min(MAX_PETALS, Math.max(MIN_PETALS, w / PX_PER_PETAL)))

const stepPetal = (p: Petal, w: number, h: number) => {
  p.p += 0.018
  p.r += p.vr
  p.x += p.vx + Math.sin(p.p) * 0.35
  p.y += p.vy

  if (p.y > h + 20 || p.x < -30) {
    Object.assign(p, makePetal(w, h, false))
  }
}

const petalPath = (g: CanvasRenderingContext2D, r: number) => {
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(r * 0.58, -r * 0.12, r * 0.66, -r * 0.86, r * 0.17, -r)
  g.lineTo(0, -r * 0.8)
  g.lineTo(-r * 0.17, -r)
  g.bezierCurveTo(-r * 0.66, -r * 0.86, -r * 0.58, -r * 0.12, 0, 0)
}

const draw = (
  g: CanvasRenderingContext2D,
  petals: Petal[],
  w: number,
  h: number,
  color: string
) => {
  g.clearRect(0, 0, w, h)
  g.fillStyle = color

  for (const p of petals) {
    g.save()
    g.translate(p.x, p.y)
    g.rotate(p.r)
    g.scale(1, Math.cos(p.p))
    g.globalAlpha = p.a
    petalPath(g, p.s)
    g.fill()
    g.restore()
  }
}

const fit = (petals: Petal[], w: number, h: number) => {
  const count = petalCount(w)

  while (petals.length < count) {
    petals.push(makePetal(w, h, true))
  }

  petals.length = count
}

const run = (canvas: HTMLCanvasElement, g: CanvasRenderingContext2D) => {
  const root = document.documentElement
  const color = getComputedStyle(root).getPropertyValue("--sakura").trim()
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const petals: Petal[] = []
  let w = 0
  let h = 0
  let frame = 0

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR)
    w = root.clientWidth
    h = root.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    fit(petals, w, h)
    draw(g, petals, w, h, color)
  }

  const tick = () => {
    for (const p of petals) {
      stepPetal(p, w, h)
    }

    draw(g, petals, w, h, color)
    frame = requestAnimationFrame(tick)
  }

  resize()
  addEventListener("resize", resize)

  if (!still) {
    frame = requestAnimationFrame(tick)
  }

  return () => {
    cancelAnimationFrame(frame)
    removeEventListener("resize", resize)
  }
}

export const Petals = () => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const g = canvas?.getContext("2d")

    return canvas && g ? run(canvas, g) : undefined
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
