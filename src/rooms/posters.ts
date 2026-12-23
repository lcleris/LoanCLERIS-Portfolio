import type { View } from "./overlay"
import type { Room } from "./room"
import type { Color, PerspectiveCamera, WebGLRenderer } from "three"

import {
  BoxGeometry,
  CanvasTexture,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Color as Shade,
  SRGBColorSpace,
  Vector3,
} from "three"

import { nextLit, shuffled } from "./combination"
import { listenToHolds } from "./hold"
import { clamp, gapShare, mix, seg, spring } from "./journey"
import { layOver } from "./overlay"
import { neonFlicker } from "./signs"

const FULL = import.meta.glob<string>("../../assets/posters/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
})

const SMALL = import.meta.glob<string>("../../assets/posters/wall/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
})

const WIDTH = 0.44
const HEIGHT = 0.782
const FRAME = 0.028
const DEPTH = 0.035
const OUTER_WIDTH = WIDTH + 2 * FRAME
const OUTER_HEIGHT = HEIGHT + 2 * FRAME
const FACE = 0.08
const STEP = 0.6
const MIDDLE = { x: 0.42, y: 2.52 }

const LAYOUT_WIDTH = 900

const NEON = "#4fc4ff"
const NEON_CORE = "#f1faff"
const NEON_MARGIN = 0.16
const NEON_MS = 450
const SHINE_MS = 1400

const LIGHT_PICTURES = new Set(["2025-1-series"])

const CORNERS = [-0.5, 0.5].flatMap((x) =>
  [-0.5, 0.5].map((y) => [x * OUTER_WIDTH, y * OUTER_HEIGHT] as const)
)

const open = async (url: string | undefined) => {
  if (url === undefined) {
    throw new Error("No picture for a poster")
  }

  const image = new Image()

  image.src = url
  await image.decode()

  return image
}

const shadowTexture = () => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  const offCanvas = 256

  canvas.width = 128
  canvas.height = 192

  if (pen) {
    pen.shadowColor = "black"
    pen.shadowBlur = 24
    pen.shadowOffsetX = offCanvas
    pen.fillRect(24 - offCanvas, 24, 80, 144)
  }

  return new CanvasTexture(canvas)
}

const neonTexture = () => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")
  const pixels = 512
  const margin = NEON_MARGIN * pixels
  const tube = FRAME * pixels

  canvas.width = (OUTER_WIDTH + 2 * NEON_MARGIN) * pixels
  canvas.height = (OUTER_HEIGHT + 2 * NEON_MARGIN) * pixels

  if (pen) {
    const path = new Path2D()

    path.roundRect(
      margin + tube / 2,
      margin + tube / 2,
      OUTER_WIDTH * pixels - tube,
      OUTER_HEIGHT * pixels - tube,
      tube / 2
    )
    pen.shadowColor = NEON
    pen.strokeStyle = NEON
    pen.lineWidth = tube

    for (const blur of [70, 36, 14]) {
      pen.shadowBlur = blur
      pen.stroke(path)
    }

    pen.shadowBlur = 6
    pen.lineWidth = tube * 0.4
    pen.strokeStyle = NEON_CORE
    pen.stroke(path)
  }

  const texture = new CanvasTexture(canvas)

  texture.colorSpace = SRGBColorSpace

  return texture
}

interface Shared {
  neon: CanvasTexture
  shadow: CanvasTexture
}

const createPoster = (button: HTMLElement, { neon, shadow }: Shared) => {
  const { name = "", poster: file = "", year = "" } = button.dataset
  const canvas = document.createElement("canvas")
  const texture = new CanvasTexture(canvas)
  const holder = new Group()
  const print = new Group()

  const picture = new Mesh(
    new PlaneGeometry(WIDTH, HEIGHT),
    new MeshBasicMaterial({ map: texture })
  )

  const frame = new Mesh(
    new BoxGeometry(OUTER_WIDTH, OUTER_HEIGHT, DEPTH),
    new MeshBasicMaterial({ color: 0xf7_f2_f6 })
  )

  const shade = new Mesh(
    new PlaneGeometry(OUTER_WIDTH * 1.6, OUTER_HEIGHT * 1.33),
    new MeshBasicMaterial({
      color: 0x3a_08_30,
      depthWrite: false,
      map: shadow,
      transparent: true,
    })
  )

  const tube = new Mesh(
    new PlaneGeometry(
      OUTER_WIDTH + 2 * NEON_MARGIN,
      OUTER_HEIGHT + 2 * NEON_MARGIN
    ),
    new MeshBasicMaterial({
      depthWrite: false,
      map: neon,
      opacity: 0,
      transparent: true,
    })
  )

  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  picture.position.z = DEPTH / 2 + 0.002
  tube.position.z = DEPTH / 2 + 0.006
  print.add(frame, picture, tube)
  holder.add(print)

  const paint = (image: HTMLImageElement) => {
    const pen = canvas.getContext("2d")

    // A texture keeps the size it was first sent with.
    texture.dispose()
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight

    if (!pen) {
      return
    }

    const [make = "", ...model] = name.split(" ")

    const line = (
      text: string,
      { gap, size, y }: { gap: number; size: number; y: number }
    ) => {
      pen.font = `500 ${size}px "Atkinson Hyperlegible Next", system-ui, sans-serif`
      pen.letterSpacing = `${gap}px`
      pen.fillText(text, (LAYOUT_WIDTH + gap) / 2, y)
    }

    pen.drawImage(image, 0, 0)
    pen.scale(canvas.width / LAYOUT_WIDTH, canvas.width / LAYOUT_WIDTH)
    pen.fillStyle = LIGHT_PICTURES.has(file) ? "black" : "white"
    pen.globalAlpha = 0.9
    pen.textAlign = "center"
    line(make, { gap: 18, size: 46, y: 160 })
    line(model.join(" "), { gap: 12, size: 72, y: 256 })
    line(year, { gap: 12, size: 44, y: 334 })
    pen.globalAlpha = 0.6
    pen.fillRect(LAYOUT_WIDTH / 2 - 70, 384, 140, 3)
    texture.needsUpdate = true
  }

  return {
    button,
    file,
    frame,
    holder,
    home: new Vector3(),
    lift: 0,
    out: { at: 0, speed: 0 },
    paint,
    picture,
    place: Number(button.dataset.place),
    power: 0,
    print,
    shade,
    sharp: false,
    texture,
    tube,
  }
}

type Poster = ReturnType<typeof createPoster>

const aimOf = (
  camera: PerspectiveCamera,
  { height, narrow, width }: View,
  aim: Matrix4
) => {
  const visibleHeight = Math.min(height, innerHeight)
  const across = narrow ? 0.82 : 0.44

  const tall = Math.min(
    visibleHeight * 0.8,
    (width * across * OUTER_HEIGHT) / OUTER_WIDTH
  )

  const far = camera.position.length() / 2
  const window = 2 * far * Math.tan((camera.fov * Math.PI) / 360)

  const at = new Vector3(
    narrow ? 0 : 0.4,
    1 - visibleHeight / height,
    0
  ).applyMatrix4(camera.projectionMatrixInverse)

  at.multiplyScalar(-far / at.z)

  const scale = ((tall / height) * window) / OUTER_HEIGHT

  return aim
    .makeScale(scale, scale, scale)
    .setPosition(at)
    .premultiply(camera.matrixWorld)
}

interface Answers {
  redraw: () => void
  // Every frame is lit, in the right order.
  solved: () => void
}

export const createPosters = (
  renderer: WebGLRenderer,
  { redraw, solved }: Answers
) => {
  const layer = document.querySelector<HTMLElement>("[data-posters]")
  const shared = { neon: neonTexture(), shadow: shadowTexture() }

  const inOrder = [
    ...(layer?.querySelectorAll<HTMLElement>("[data-poster]") ?? []),
  ]
    .map((button) => createPoster(button, shared))
    .toSorted((a, b) => a.place - b.place)

  const posters = shuffled(inOrder.length).flatMap((i) => inOrder[i] ?? [])

  // Tab follows the wall from left to right, and does not give the answer away.
  layer?.append(...posters.map(({ button }) => button))

  const listening = new AbortController()
  const { signal } = listening
  const aim = new Matrix4()
  const inside = new Matrix4()
  const place = new Vector3()
  const size = new Vector3()
  const turn = new Quaternion()
  const white = new Shade(1, 1, 1)
  let wall: ReturnType<Room["part"]>
  let held: Poster | undefined
  let near: Poster | undefined
  let takenAt = 0
  let snap = false
  let lit = 0
  let wrong: Poster | undefined
  let shone = 0

  const sharpen = async (poster: Poster) => {
    if (poster.sharp) {
      return
    }

    poster.sharp = true

    try {
      poster.paint(await open(FULL[`../../assets/posters/${poster.file}.webp`]))
      redraw()
    } catch (error) {
      poster.sharp = false
      reportError(error)
    }
  }

  const take = (poster: Poster | undefined, instant = false) => {
    if (poster === held) {
      return
    }

    held = poster
    snap = instant
    takenAt = scrollY

    if (poster) {
      sharpen(poster).catch(reportError)
    }
  }

  const ownerOf = (target: EventTarget | null) =>
    posters.find(
      ({ button }) => target instanceof Node && button.contains(target)
    )

  const approach = (poster: Poster) => {
    near = poster
    sharpen(poster).catch(reportError)
  }

  const press = (poster: Poster | undefined, instant: boolean) => {
    if (held || !poster) {
      take(undefined, instant)

      return
    }

    const before = wrong ? 0 : lit

    lit = nextLit(before, poster.place)
    wrong = undefined

    if (lit === 0) {
      // The wrong tube comes on with the others, then they all go out (`step`).
      lit = before
      wrong = poster
    }
  }

  listenToHolds({ find: ownerOf, hold: take, press }, signal)

  const leave = () => {
    near = undefined
  }

  for (const poster of posters) {
    const { button } = poster

    button.addEventListener(
      "pointerenter",
      ({ pointerType }) => {
        if (pointerType === "mouse") {
          approach(poster)
        }
      },
      { signal }
    )
    button.addEventListener("pointerleave", leave, { signal })
    button.addEventListener("blur", leave, { signal })
  }

  addEventListener(
    "keydown",
    ({ key }: KeyboardEvent) => {
      if (key === "Escape") {
        take(undefined, true)
      }
    },
    { signal }
  )
  addEventListener(
    "focusin",
    ({ target }) => {
      const poster = ownerOf(target)

      if (!poster) {
        take(undefined, true)
      } else if (poster.button.matches(":focus-visible")) {
        approach(poster)
      }
    },
    { signal }
  )

  const pose = (poster: Poster, camera: PerspectiveCamera, view: View) => {
    const { button, holder, home, out } = poster

    holder.position.copy(home).lerp(place, out.at)
    holder.quaternion.identity().slerp(turn, out.at)
    holder.scale.setScalar(1).lerp(size, out.at)
    holder.updateWorldMatrix(false, false)

    layOver(
      button,
      CORNERS.map(([x, y]) =>
        new Vector3(x, y, 0).applyMatrix4(holder.matrixWorld)
      ),
      camera,
      view
    )
    button.style.zIndex = poster === held ? "1" : ""
  }

  const light = (ms: number, still: boolean) => {
    if (wrong?.power === 1) {
      lit = 0
      wrong = undefined
    }

    // All five shine for a moment, then their light goes into the car (drive.ts).
    shone = lit === posters.length ? shone + ms : 0

    if (shone > SHINE_MS) {
      lit = 0
      solved()
    }

    for (const poster of posters) {
      const { button, tube } = poster
      const on = poster.place < lit || poster === wrong
      const pressed = String(on)

      if (button.ariaPressed !== pressed) {
        button.ariaPressed = pressed
        redraw()
      }

      poster.power = clamp(
        poster.power + ((on ? 1 : -1) * Math.min(ms, 100)) / NEON_MS
      )
      tube.material.opacity = still
        ? Number(on)
        : neonFlicker(mix(0.72, 0.94, poster.power))
    }
  }

  const fill = () => {
    for (const { texture } of posters) {
      renderer.initTexture(texture)
    }

    renderer.initTexture(shared.neon)
  }

  return {
    fill,
    hang: (room: Room) => {
      wall = room.part("right")

      for (const [i, poster] of posters.entries()) {
        const { holder, home, shade } = poster

        home.set(
          MIDDLE.x + (i - (posters.length - 1) / 2) * STEP,
          MIDDLE.y,
          FACE + DEPTH / 2
        )
        shade.position.set(home.x - 0.02, home.y - 0.05, FACE + 0.003)
        wall?.add(shade, holder)
      }
    },
    held: () => held,
    load: async () => {
      await document.fonts
        .load('500 46px "Atkinson Hyperlegible Next"')
        .catch(() => null)
      await Promise.all(
        posters.map(async ({ file, paint }) => {
          paint(await open(SMALL[`../../assets/posters/wall/${file}.webp`]))
        })
      )
      fill()
    },
    place: (camera: PerspectiveCamera, view: View) => {
      if (!wall || layer?.style.visibility !== "visible") {
        return
      }

      camera.updateMatrixWorld()
      wall.updateWorldMatrix(true, false)
      inside
        .copy(wall.matrixWorld)
        .invert()
        .multiply(aimOf(camera, view, aim))
        .decompose(place, turn, size)

      for (const poster of posters) {
        pose(poster, camera, view)
      }
    },
    release: () => {
      for (const { texture } of posters) {
        texture.dispose()
      }

      shared.neon.dispose()
    },
    step: (atDesk: boolean, ms: number, still: boolean) => {
      if (!atDesk || Math.abs(scrollY - takenAt) > innerHeight * 0.08) {
        take(undefined)
      }

      if (layer) {
        layer.style.visibility = wall && atDesk ? "visible" : "hidden"
      }

      for (const poster of posters) {
        const to = Number(poster === held)

        poster.out =
          snap || still ? { at: to, speed: 0 } : spring(poster.out, to, ms)
        poster.lift = mix(
          poster.lift,
          Number(poster === near && poster !== held && !still),
          gapShare(0.2, ms)
        )
        poster.print.position.z = poster.lift * 0.09
      }

      snap = false

      if (atDesk) {
        light(ms, still)
      }

      const farthestOffWall = Math.max(0, ...posters.map(({ out }) => out.at))

      return farthestOffWall
    },
    stop: () => {
      listening.abort()

      if (layer) {
        layer.style.visibility = "hidden"
      }
    },
    tint: (tint: Color) => {
      for (const { frame, out, picture, shade } of posters) {
        picture.material.color.lerpColors(tint, white, out.at)
        frame.material.color.set(0xf7_f2_f6).multiply(picture.material.color)
        shade.material.opacity = 0.5 * (1 - seg(out.at, 0, 0.3))
      }
    },
  }
}
