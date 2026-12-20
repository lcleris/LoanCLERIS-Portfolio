// The Sweep (DESIGN.md, "Motion"): three rings and a final disc grow from one point until they
// cover the viewport. `mid` runs under the last disc, then the layer fades out and is removed.
// Its two uses are leaving the hero and changing theme. Under reduced motion the caller skips it.
// The growth itself, duration and easing, is the `sweep-disc` utility of styles/app.css.

const RINGS = ["bg-sweep-1", "bg-sweep-2", "bg-sweep-3"]
const RING_GAP_MS = 70
const FADE_MS = 320

// The discs end past the farthest corner, so no edge of the last one is left on screen.
const OVERSHOOT_PX = 20

let sweeping = false

/**
 * `ground` is the colour of the last disc: the page ground, or the ground of the next theme
 * when the Sweep carries a theme change. A call made while a Sweep runs does nothing.
 */
export const sweep = async (
  origin: { x: number; y: number },
  mid: () => void,
  ground = "var(--background)"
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
      disc.style.background = ground
    }

    layer.append(disc)
  }

  document.body.append(layer)

  try {
    // The last disc starts last, so it is the last to cover the viewport.
    await layer.lastElementChild?.getAnimations().at(0)?.finished
    mid()
    await layer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FADE_MS,
      easing: "ease",
    }).finished
  } finally {
    layer.remove()
    sweeping = false
  }
}
