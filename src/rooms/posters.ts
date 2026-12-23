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

import { ease, mix, seg, spring } from "./journey"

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

/** The words are laid out on a picture 900 wide. */
const PAGE = 900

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

  canvas.width = 128
  canvas.height = 192

  if (pen) {
    // Drawn outside of the picture: only its shadow falls inside.
    pen.shadowColor = "black"
    pen.shadowBlur = 24
    pen.shadowOffsetX = 256
    pen.fillRect(24 - 256, 24, 80, 144)
  }

  return new CanvasTexture(canvas)
}

const createPoster = (button: HTMLElement, shadow: CanvasTexture) => {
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

  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  picture.position.z = DEPTH / 2 + 0.002
  print.add(frame, picture)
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
      pen.font = `500 ${size}px Geist, system-ui, sans-serif`
      pen.letterSpacing = `${gap}px`
      pen.fillText(text, (PAGE + gap) / 2, y)
    }

    pen.drawImage(image, 0, 0)
    pen.scale(canvas.width / PAGE, canvas.width / PAGE)
    pen.fillStyle = LIGHT_PICTURES.has(file) ? "black" : "white"
    pen.globalAlpha = 0.9
    pen.textAlign = "center"
    line(make, { gap: 18, size: 46, y: 160 })
    line(model.join(" "), { gap: 12, size: 72, y: 256 })
    line(year, { gap: 12, size: 44, y: 334 })
    pen.globalAlpha = 0.6
    pen.fillRect(PAGE / 2 - 70, 384, 140, 3)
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
    print,
    shade,
    sharp: false,
    texture,
  }
}

type Poster = ReturnType<typeof createPoster>

interface View {
  height: number
  narrow: boolean
  width: number
}

/** Where a poster off the wall floats, in front of the camera. */
const aimOf = (
  camera: PerspectiveCamera,
  { height, narrow, width }: View,
  aim: Matrix4
) => {
  // The canvas is as tall as the largest window of a phone, which may show less of it.
  const seen = Math.min(height, innerHeight)
  const across = narrow ? 0.82 : 0.44

  const tall = Math.min(
    seen * 0.8,
    (width * across * OUTER_HEIGHT) / OUTER_WIDTH
  )

  const far = camera.position.length() / 2
  const window = 2 * far * Math.tan((camera.fov * Math.PI) / 360)

  const at = new Vector3(narrow ? 0 : 0.4, 1 - seen / height, 0).applyMatrix4(
    camera.projectionMatrixInverse
  )

  at.multiplyScalar(-far / at.z)

  const scale = ((tall / height) * window) / OUTER_HEIGHT

  return aim
    .makeScale(scale, scale, scale)
    .setPosition(at)
    .premultiply(camera.matrixWorld)
}

/**
 * The five cars on the wall of the desk room. Each one is a button of the page
 * (src/panels/intro/posters.tsx) laid over its poster in the scene, so a mouse, a finger and the
 * keyboard all take it off the wall.
 */
export const createPosters = (renderer: WebGLRenderer, redraw: () => void) => {
  const layer = document.querySelector<HTMLElement>("[data-posters]")
  const shadow = shadowTexture()

  const posters = [
    ...(layer?.querySelectorAll<HTMLElement>("[data-poster]") ?? []),
  ].map((button) => createPoster(button, shadow))

  const listening = new AbortController()
  const { signal } = listening
  const aim = new Matrix4()
  const inside = new Matrix4()
  const corner = new Vector3()
  const place = new Vector3()
  const size = new Vector3()
  const turn = new Quaternion()
  const white = new Shade(1, 1, 1)
  let wall: ReturnType<Room["part"]>
  let held: Poster | undefined
  let near: Poster | undefined
  let takenAt = 0
  let snap = false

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

    for (const { button } of posters) {
      button.ariaPressed = String(button === held?.button)
    }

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
    "click",
    ({ detail, target }: MouseEvent) => {
      const poster = ownerOf(target)

      // A click with no `detail` comes from the keyboard, which never waits for a flight.
      take(poster === held ? undefined : poster, detail === 0)
    },
    { signal }
  )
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

    const points = CORNERS.map(([x, y]) => {
      corner.set(x, y, 0).applyMatrix4(holder.matrixWorld).project(camera)

      return [
        ((corner.x + 1) / 2) * view.width,
        ((1 - corner.y) / 2) * view.height,
      ] as const
    })

    const left = Math.min(...points.map(([x]) => x))
    const top = Math.min(...points.map(([, y]) => y))

    Object.assign(button.style, {
      height: `${Math.max(...points.map(([, y]) => y)) - top}px`,
      transform: `translate(${left}px, ${top}px)`,
      width: `${Math.max(...points.map(([x]) => x)) - left}px`,
      zIndex: poster === held ? "1" : "",
    })
  }

  return {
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
      await document.fonts.load("500 46px Geist").catch(() => null)
      await Promise.all(
        posters.map(async ({ file, paint, texture }) => {
          paint(await open(SMALL[`../../assets/posters/wall/${file}.webp`]))
          renderer.initTexture(texture)
        })
      )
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
    },
    /** `home` says that the page rests on the desk. Returns how far a poster is off the wall. */
    step: (home: boolean, ms: number, still: boolean) => {
      if (!home || Math.abs(scrollY - takenAt) > innerHeight * 0.08) {
        take(undefined)
      }

      if (layer) {
        layer.style.visibility = wall && home ? "visible" : "hidden"
      }

      for (const poster of posters) {
        const to = Number(poster === held)

        poster.out =
          snap || still ? { at: to, speed: 0 } : spring(poster.out, to, ms)
        poster.lift = mix(
          poster.lift,
          Number(poster === near && poster !== held && !still),
          ease(0.2, ms)
        )
        poster.print.position.z = poster.lift * 0.09
      }

      snap = false

      return Math.max(0, ...posters.map(({ out }) => out.at))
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
