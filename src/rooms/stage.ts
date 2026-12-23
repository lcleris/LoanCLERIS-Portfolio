import type { Leg } from "./journey"
import type { Standing } from "./room"
import type { Loaded } from "./shelf"
import type { RoomName } from "./stops"

import { Color } from "three"

import { readTheme, subscribeTheme } from "../theme/theme"
import { point } from "./camera"
import { createCopies } from "./copies"
import { createCutScenes } from "./cut-scenes"
import { followPage } from "./follow"
import { gapShare, heavy, mix, roomChange, seg, smooth } from "./journey"
import { createKeys } from "./key-cloud"
import { listenToKeyboard } from "./keyboard"
import { LIVES } from "./lives"
import { createPage } from "./page"
import { createPosters } from "./posters"
import { loadRoom } from "./room"
import { createSecrets, hereAt } from "./secrets"
import { createSet, GLOW_DISTANCE } from "./set"
import { createShelf } from "./shelf"
import { listenToWheel } from "./snap"
import { ROOMS, STOPS, turnsRoom } from "./stops"

const WHOLE: Standing = { floor: 1, go: 0, land: 1, onTop: false, walls: 1 }

// The room with its lights down, while a cut scene brings its own.
const DARK = new Color(0x4a_55_a8)
const NIGHT = new Color(0xd6_da_ff)

const NARROW = "(width < 821px)"

const roomAt = (stop: number) => STOPS[stop]?.room

const roomsOf = (stops: readonly number[]) =>
  new Set(stops.flatMap((stop) => roomAt(stop) ?? []))

const around = (stop: number) => roomsOf([stop, stop + 1, stop - 1, stop + 2])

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

// The room of an act: all of it goes but the chair Loan sits in.
const emptied = (away: number) =>
  ({
    floor: 1 - smooth(seg(away, 0.55, 0.95)),
    go: away,
    land: 1,
    onTop: false,
    stays: "foot",
    walls: 1 - heavy(seg(away, 0.3, 0.9)),
  }) satisfies Standing

const standingAt = (leg: Leg, away: number) => {
  const [leaving, coming] =
    roomAt(leg.from) === roomAt(leg.to) ? [WHOLE, WHOLE] : standingOf(leg.way)

  return [away > 0 ? emptied(away) : leaving, coming] as const
}

export const startStage = (canvas: HTMLCanvasElement) => {
  const set = createSet(canvas)
  const { camera, glow, renderer, scene, under, world } = set
  const page = createPage()
  const { copies } = page
  const texts = createCopies(copies)
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const narrow = matchMedia(NARROW)
  const names = [...new Set(STOPS.map(({ room }) => room))]

  const signs = new Map(
    names.map((name) => {
      const stop = STOPS.findIndex(({ room }) => room === name)

      return [name, copies[stop]?.parentElement?.dataset.sign ?? ""] as const
    })
  )

  const keys = createKeys()

  const wake = () => {
    dirty = true
  }

  const secrets = createSecrets(renderer, wake)
  const cuts = createCutScenes(wake)

  const posters = createPosters(renderer, {
    redraw: wake,
    solved: secrets.drive,
  })

  const furnish = async (name: RoomName) => {
    const [room] = await Promise.all([
      loadRoom(renderer, name, signs.get(name) ?? ""),
      name === "desk" ? posters.load() : null,
    ])

    if (name !== "desk") {
      return room
    }

    posters.hang(room)
    secrets.furnish(room)

    return {
      ...room,
      fill: async () => {
        await room.fill()
        posters.fill()
      },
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

    // A cut scene moves what the life of the room has hung in it, so the life comes first.
    const life = LIVES[name]?.(room, keys.cap)

    cuts.furnish(name, room)

    return { life, room }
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
  let shownReady = false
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

  page.sync()
  resize()

  const journey = followPage(page.rests)

  const bornOf = (loaded: Loaded | undefined, now: number) => {
    if (!loaded) {
      return 0
    }

    return still.matches
      ? 1
      : seg(now, loaded.bornAt, loaded.bornAt + loaded.build)
  }

  const standRooms = (leg: Leg, now: number, away: number) => {
    const a = roomAt(leg.from)
    const b = roomAt(leg.to)
    const [leaving, coming] = standingAt(leg, away)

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

    glow.color.set(a).lerp(colour.set(b), smooth(seg(leg.way, 0.2, 0.9)))
    glow.opacity.value = mix(0.3, 0.34, dark) * born
    glow.mesh.scale.setScalar(size * Math.max(1.3, (width / height) * 0.95))
    under.opacity.value = mix(0.24, 0.5, dark) * born
  }

  const clearForPoster = (leg: Leg, out: number) => {
    const covered = narrow.matches ? smooth(seg(out, 0, 0.6)) : 0

    canvas.style.setProperty("--covered", String(covered))
    texts.draw(leg, { at: page.at(), covered, still: still.matches })
  }

  const needsStillRedraw = (stop: number) => {
    const ready = shelf.ready().some(([name]) => name === roomAt(stop))
    const poster = posters.held()

    const changed =
      stop !== shownStop || ready !== shownReady || poster !== shownPoster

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
    shownReady = ready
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

    if (page.sync()) {
      resize()
    }

    journey.step(now, still.matches)

    const leg = journey.leg()

    shelf.update(
      roomsOf([leg.from, leg.to]),
      leg.way === 0 ? around(leg.from) : null,
      now
    )
    dark = still.matches ? theme : mix(dark, theme, gapShare(0.08, ms))
    lean.x = mix(lean.x, lean.goalX, gapShare(0.06, ms))
    lean.y = mix(lean.y, lean.goalY, gapShare(0.06, ms))

    const atDesk = leg.from === 0 && leg.way < 0.1
    const here = hereAt(leg.from, leg.way)

    secrets.step({
      atDesk,
      covered: posters.held() !== undefined,
      now,
      still: still.matches,
    })

    const time = (now - start) / 1000

    cuts.step({ leg, ms, still: still.matches })

    const act = secrets.playing()
    const mood = secrets.mood(here)

    clearForPoster(leg, posters.step(atDesk && !act, ms, still.matches))

    if (still.matches && !needsStillRedraw(leg.from)) {
      return
    }

    const born = bornOf(shelf.first(), now)
    const { turn } = roomChange(leg.way)

    tint
      .setRGB(mix(1, 0.9, dark), mix(1, 0.87, dark), mix(1, 0.97, dark))
      .lerp(NIGHT, mood.night)
      .lerp(DARK, cuts.night())
    world.rotation.y =
      (turnsRoom(leg)
        ? -turn * Math.PI * 2 * Math.sign(leg.to - leg.from)
        : 0) + (shelf.first() ? (1 - heavy(born)) * 1.1 : 0)
    standRooms(leg, now, mood.away)
    secrets.pose({ here, ms, now: now - start, still: still.matches })
    cuts.pose({ still: still.matches, time })
    keys.tint(tint)
    keys.draw({
      born,
      detour: act ? { figure: act.figure, way: mood.keys } : cuts.keys(),
      leg,
      still: still.matches,
      time,
    })
    point(camera, {
      detour: act ? { shot: act.shot, way: mood.near } : cuts.near(),
      height,
      lean: still.matches ? { x: 0, y: 0 } : lean,
      leg,
      narrow: narrow.matches,
      width,
    })
    cuts.place(camera, { height, narrow: narrow.matches, width })
    posters.place(camera, { height, narrow: narrow.matches, width })
    secrets.place(camera, { height, narrow: narrow.matches, width })
    secrets.tint(tint)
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
    secrets.stop()
    cuts.stop()
    texts.stop()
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
