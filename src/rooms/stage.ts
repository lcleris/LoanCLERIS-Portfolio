import type { Leg } from "./journey"
import type { Standing } from "./room"
import type { Loaded } from "./shelf"
import type { RoomName } from "./stops"

import { Color } from "three"

import { readTheme, subscribeTheme } from "../theme/theme"
import { point } from "./camera"
import { followPage } from "./follow"
import {
  copyOpacity,
  ease,
  heavy,
  legAt,
  mix,
  roomChange,
  seg,
  smooth,
} from "./journey"
import { createKeys } from "./key-cloud"
import { listenToKeyboard } from "./keyboard"
import { LIVES } from "./lives"
import { createPage } from "./page"
import { createPosters } from "./posters"
import { loadRoom } from "./room"
import { createSet, GLOW_DISTANCE } from "./set"
import { createShelf } from "./shelf"
import { listenToWheel } from "./snap"
import { ROOMS, STOPS } from "./stops"

const WHOLE: Standing = { floor: 1, go: 0, land: 1, onTop: false, walls: 1 }

const NARROW = "(width < 821px)"

const roomAt = (stop: number) => STOPS[stop]?.room

const roomsOf = (stops: readonly number[]) =>
  new Set(stops.flatMap((stop) => roomAt(stop) ?? []))

const around = ({ from, to, way }: Leg) => {
  const here = way < 0.5 ? from : to

  return roomsOf([here, from, to, here + 1, here - 1, here + 2])
}

const standingOf = (way: number) => {
  const { change, fall, go, land, rise } = roomChange(way)

  return [
    {
      floor: Number(change < 0.62),
      go,
      land: 1,
      onTop: false,
      walls: 1 - fall,
    },
    {
      floor: smooth(seg(change, 0.36, 0.6)),
      go: 0,
      land,
      onTop: true,
      walls: rise,
    },
  ] satisfies [Standing, Standing]
}

const fadeCopy = (copy: HTMLElement, shown: number) => {
  const opacity = String(Math.round(shown * 1000) / 1000)

  if (copy.style.opacity !== opacity) {
    copy.style.opacity = opacity
    copy.style.pointerEvents = Number(opacity) > 0.5 ? "" : "none"
  }
}

export const startStage = (canvas: HTMLCanvasElement) => {
  const set = createSet(canvas)
  const { camera, glow, renderer, scene, under, world } = set
  const page = createPage()
  const { copies } = page
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const narrow = matchMedia(NARROW)
  const names = [...new Set(STOPS.map(({ room }) => room))]

  const signs = new Map(
    names.map((name, i) => {
      const stop = STOPS.findIndex(({ room }) => room === name)

      return [
        name,
        {
          name: copies[stop]?.parentElement?.dataset.sign ?? "",
          number: i + 1,
        },
      ] as const
    })
  )

  const keys = createKeys()

  const posters = createPosters(renderer, () => {
    dirty = true
  })

  const furnish = async (name: RoomName) => {
    const sign = signs.get(name) ?? { name, number: 0 }

    const [room] = await Promise.all([
      loadRoom(renderer, name, sign),
      name === "desk" ? posters.load() : null,
    ])

    if (name !== "desk") {
      return room
    }

    posters.hang(room)

    return {
      ...room,
      release: () => {
        room.release()
        posters.release()
      },
    }
  }

  const shelf = createShelf(async (name) => {
    const room = await furnish(name)

    room.group.visible = false
    world.add(room.group)

    return { life: LIVES[name]?.(room, keys.cap), room }
  })

  const lean = { goalX: 0, goalY: 0, x: 0, y: 0 }
  const tint = new Color(1, 1, 1)
  const colour = new Color()
  const start = performance.now()
  let width = 0
  let height = 0
  let dark = Number(readTheme() === "dark")
  let theme = dark
  let shownStop = -1
  let shownPoster = posters.held()
  let shownRooms = 0
  let dirty = true
  let last = start
  let frame = 0

  world.add(keys.group)

  const resize = () => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    camera.aspect = width / height
    renderer.setSize(width, height, false)
    dirty = true
  }

  page.read()
  resize()

  const journey = followPage(page.rests)

  const bornOf = (loaded: Loaded | undefined, now: number) => {
    if (!loaded) {
      return 0
    }

    return still.matches
      ? 1
      : seg(now, loaded.room.bornAt, loaded.room.bornAt + loaded.build)
  }

  const standRooms = (leg: Leg, now: number) => {
    const a = roomAt(leg.from)
    const b = roomAt(leg.to)
    const [leaving, coming] = a === b ? [WHOLE, WHOLE] : standingOf(leg.way)

    for (const [name, loaded] of shelf.ready()) {
      const { life, room } = loaded
      const on = name === a || name === b

      room.group.visible = on

      if (on) {
        const pose = name === a ? leaving : coming
        const born = bornOf(loaded, now)
        const landed = Math.min(pose.land, seg(born, 0.3, 1))

        room.stand({
          ...pose,
          floor: Math.min(pose.floor, heavy(seg(born, 0, 0.35))),
          land: landed,
          walls: Math.min(pose.walls, heavy(seg(born, 0, 0.45))),
        })
        room.tint(tint)

        if (!still.matches) {
          life?.({
            landed: landed * (1 - pose.go),
            pointer: lean.x,
            time: (now - start) / 1000,
          })
        }
      }
    }
  }

  const paint = (leg: Leg, born: number) => {
    const a = ROOMS[roomAt(leg.from) ?? "desk"].glow
    const b = ROOMS[roomAt(leg.to) ?? "desk"].glow
    const size = 2 * Math.tan((camera.fov * Math.PI) / 360) * GLOW_DISTANCE

    glow.material.color
      .set(a)
      .lerp(colour.set(b), smooth(seg(leg.way, 0.2, 0.9)))
    glow.material.opacity = mix(0.3, 0.34, dark) * born
    glow.scale.setScalar(size * Math.max(1.3, (width / height) * 0.95))
    under.material.opacity = mix(0.24, 0.5, dark) * born
  }

  // On a phone a poster takes the whole window: the text and the fade of the canvas make room.
  const clear = (leg: Leg, out: number) => {
    const covered = narrow.matches ? smooth(seg(out, 0, 0.6)) : 0

    const scrolled = legAt(page.at(), STOPS.length)

    canvas.style.setProperty("--covered", String(covered))

    for (const [i, copy] of copies.entries()) {
      // The page glides ahead of the rooms: a text is gone before it slides under the top bar.
      const shown = still.matches
        ? 1
        : Math.min(copyOpacity(i, leg), copyOpacity(i, scrolled))

      fadeCopy(copy, i === 0 ? shown * (1 - covered) : shown)
    }
  }

  // Without motion, only a change is drawn.
  const drawsStill = (stop: number) => {
    const rooms = shelf.ready().length
    const poster = posters.held()

    const changed =
      stop !== shownStop || rooms !== shownRooms || poster !== shownPoster

    if (!(dirty || changed)) {
      return false
    }

    if (changed && shownStop !== -1) {
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 300,
        easing: "ease",
      })
    }

    shownStop = stop
    shownRooms = rooms
    shownPoster = poster
    dirty = false

    return true
  }

  // Events only mark what is out of date, and this measures: a canvas that changes size is
  // cleared, so it is sized and drawn in the same frame.
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)

    const ms = now - last

    last = now

    if (page.read()) {
      resize()
    }

    journey.step(now, still.matches)

    const leg = journey.leg()

    shelf.update(roomsOf([leg.from, leg.to]), around(leg), now)
    dark = still.matches ? theme : mix(dark, theme, ease(0.08, ms))
    lean.x = mix(lean.x, lean.goalX, ease(0.06, ms))
    lean.y = mix(lean.y, lean.goalY, ease(0.06, ms))

    clear(leg, posters.step(leg.from === 0 && leg.way < 0.1, ms, still.matches))

    if (still.matches && !drawsStill(leg.from)) {
      return
    }

    const born = bornOf(shelf.first(), now)
    const { turn } = roomChange(leg.way)
    const moves = roomAt(leg.from) !== roomAt(leg.to)

    tint.setRGB(mix(1, 0.9, dark), mix(1, 0.87, dark), mix(1, 0.97, dark))
    world.rotation.y =
      (moves ? -turn * Math.PI * 2 * Math.sign(leg.to - leg.from) : 0) +
      (shelf.first() ? (1 - heavy(born)) * 1.1 : 0)
    standRooms(leg, now)
    keys.tint(tint)
    keys.draw({
      born,
      leg,
      still: still.matches,
      time: (now - start) / 1000,
    })
    point(camera, {
      height,
      lean: still.matches ? { x: 0, y: 0 } : lean,
      leg,
      narrow: narrow.matches,
      width,
    })
    posters.place(camera, { height, narrow: narrow.matches, width })
    posters.tint(tint)
    paint(leg, shelf.first() ? 1 : 0)
    renderer.render(scene, camera)
  }

  const lookAt = (event: PointerEvent) => {
    lean.goalX = event.clientX / innerWidth - 0.5
    lean.goalY = event.clientY / innerHeight - 0.5
  }

  const unsubscribe = subscribeTheme(() => {
    theme = Number(readTheme() === "dark")
    dirty = true
  })

  const redraw = () => {
    page.stale()
    dirty = true
  }

  const observer = new ResizeObserver(page.stale)

  // The copies too: a text can grow inside a section that does not.
  for (const element of [document.body, canvas, ...copies]) {
    observer.observe(element)
  }

  const stopKeyboard = listenToKeyboard(page.rests, still)
  const stopWheel = listenToWheel(page.rests, still)

  // `resize` comes before the frame and the observer after it: both are needed.
  addEventListener("resize", page.stale)
  still.addEventListener("change", redraw)
  canvas.addEventListener("webglcontextrestored", redraw)
  addEventListener("pointermove", lookAt, { passive: true })
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    unsubscribe()
    stopKeyboard()
    stopWheel()
    posters.stop()
    removeEventListener("resize", page.stale)
    still.removeEventListener("change", redraw)
    canvas.removeEventListener("webglcontextrestored", redraw)
    removeEventListener("pointermove", lookAt)

    for (const [, { room }] of shelf.ready()) {
      room.release()
    }

    renderer.dispose()
  }
}
