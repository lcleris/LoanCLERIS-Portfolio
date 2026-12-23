const RINGS = ["bg-sweep-1", "bg-sweep-2", "bg-sweep-3"]
const RING_GAP_MS = 70
const FADE_MS = 320

const OVERSHOOT_PX = 20

let sweeping = false

export const sweep = async (
  origin: { x: number; y: number },
  onCovered: () => void,
  lastDiscBackground = "var(--background)"
) => {
  if (sweeping) {
    return
  }

  sweeping = true

  const radius =
    Math.hypot(
      Math.max(origin.x, innerWidth - origin.x),
      Math.max(origin.y, innerHeight - origin.y)
    ) + OVERSHOOT_PX

  const layer = document.createElement("div")

  layer.className = "pointer-events-none fixed inset-0 z-50 overflow-hidden"
  layer.dataset.sweep = ""

  for (const [index, ring] of [...RINGS, ""].entries()) {
    const disc = document.createElement("i")

    disc.className = `sweep-disc ${ring}`
    disc.style.left = `${origin.x - radius}px`
    disc.style.top = `${origin.y - radius}px`
    disc.style.width = `${radius * 2}px`
    disc.style.height = `${radius * 2}px`
    disc.style.animationDelay = `${index * RING_GAP_MS}ms`

    if (!ring) {
      disc.style.background = lastDiscBackground
    }

    layer.append(disc)
  }

  document.body.append(layer)

  try {
    await layer.lastElementChild?.getAnimations().at(0)?.finished
    onCovered()
    await layer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FADE_MS,
      easing: "ease",
    }).finished
  } finally {
    layer.remove()
    sweeping = false
  }
}
