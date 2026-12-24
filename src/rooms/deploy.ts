import type { CutScene } from "./cut-scene"
import type { Room } from "./room"
import type { Shot } from "./stops"
import type { Texture } from "three"

import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Group,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from "three"

import { createBlob, softDot } from "./blob"
import { createDeployKeys, LOADED_BY } from "./deploy-keys"
import { createSea } from "./deploy-sea"
import { land, mix, seg, smooth } from "./journey"
import { cornersOf } from "./overlay"
import { piece } from "./toys"

const SHOT: Shot = [0, 0.75, 0.1, 5.2, 45, 27]

const LEAPS_AT = 1500
const LEAP_MS = 1000
const SPLASHES_AT = LEAPS_AT + LEAP_MS - 60
const SAILS_AT = LOADED_BY + 500
const DOCKS_AT = SAILS_AT + 4200
const LIVES_AT = DOCKS_AT + 250
const UNLOADS_AT = LIVES_AT + 1500
const RETURNS_AT = UNLOADS_AT + 900
const RETURN_MS = 1200
const DRAINS_AT = RETURNS_AT + 500
const MS = DRAINS_AT + 2200

const SCALE = 1.25

const UNLIT = new Color(0x5a_6a_78)
const LIT = new Color(0x4d_ff_a6)

// Across the podium, towards the visitor: the bake left the other side of the ship in the dark.
const ROUTE = new CatmullRomCurve3(
  [
    [-0.95, -0.55],
    [-0.45, -0.5],
    [-0.1, 0],
    [-0.15, 0.65],
    [0.25, 1.2],
  ].map(([x = 0, z = 0]) => new Vector3(x, 0, z))
)

const START = ROUTE.getPointAt(0)
const ISLAND = new Vector3(1.35, 0, 1.42)

const hop = (t: number) => 4 * t * (1 - t)

// How far the water carries a thing, from 0 on the bench to 1 at sea.
const afloatAt = (at: number, late = 0) =>
  smooth(seg(at, LEAPS_AT + late, LEAPS_AT + late + LEAP_MS)) *
  (1 - smooth(seg(at, RETURNS_AT + late, RETURNS_AT + late + RETURN_MS)))

const leapAt = (at: number, late = 0) =>
  hop(seg(at, LEAPS_AT + late, LEAPS_AT + late + LEAP_MS)) +
  hop(seg(at, RETURNS_AT + late, RETURNS_AT + late + RETURN_MS))

const createBeacon = (island: Group, map: Texture) => {
  const beacon = new Group()
  const green = new MeshBasicMaterial()

  const glow = new Sprite(
    new SpriteMaterial({
      color: 0x2f_ec_90,
      depthWrite: false,
      map,
      transparent: true,
    })
  )

  piece(
    beacon,
    new CylinderGeometry(0.018, 0.022, 0.62, 12),
    new MeshLambertMaterial({ color: 0xf7_f2_f6 }),
    0,
    0.31
  )
  piece(beacon, new SphereGeometry(0.07, 24, 16), green, 0, 0.66)
  glow.position.y = 0.66
  glow.renderOrder = 4
  beacon.add(glow)
  beacon.position.set(0.16, 0.04, -0.13)
  island.add(beacon)

  return (at: number, way: number) => {
    const up = land(seg(at, LIVES_AT - 700, LIVES_AT - 100))
    const down = smooth(seg(at, RETURNS_AT - 200, RETURNS_AT + 200))
    const shines = smooth(seg(at, LIVES_AT, LIVES_AT + 300))
    const size = up * (1 - down) * way

    beacon.visible = size > 0.01
    beacon.scale.setScalar(Math.max(0.001, size))
    green.color.lerpColors(UNLIT, LIT, shines)
    glow.material.opacity = shines * 0.8
    glow.scale.setScalar(0.5 + shines * (0.35 + Math.sin(at / 260) * 0.08))
  }
}

// A press on the ship floods the room. The layers become its cargo, and it takes them to the
// island, where they go live.
export const createDeploy = (room: Room, dot: Texture = softDot()) => {
  const part = (name: string, wide = 0, deep = wide) => {
    const thing = room.part(name) ?? new Group()
    const shadow = createBlob(wide, deep, dot)

    // It stays on the bench, and goes when the thing goes.
    shadow.position.copy(thing.position)
    shadow.position.y += 0.006
    shadow.renderOrder = 1
    shadow.visible = wide > 0
    thing.parent?.add(shadow)

    return {
      home: thing.position.clone(),
      shade: (away: number) => {
        shadow.material.opacity = 0.5 * (1 - away)
      },
      thing,
      turned: thing.rotation.y,
    }
  }

  const ship = part("ship", 1.5, 0.75)
  const crab = part("crab", 0.8, 0.6)
  const palm = part("palm", 0.75)
  const cargo = part("cargo")
  const toolbox = part("toolbox")
  // The ship, the crab and the palm stand on the bench.
  const bench = room.part("bench")?.position.clone() ?? new Vector3()

  const sea = createSea(room.group, {
    drainsAt: DRAINS_AT,
    live: ISLAND,
    livesAt: LIVES_AT,
    splash: START,
    splashesAt: SPLASHES_AT,
  })

  const keys = createDeployKeys(UNLOADS_AT)
  const island = new Group()
  const spot = new Vector3()
  const along = new Vector3()
  let last = 0

  palm.thing.add(island)

  const poseBeacon = createBeacon(island, dot)

  const floats = (x: number, z: number, at: number) =>
    Math.max(0.02, sea.heightAt(x, z, at))

  const poseShip = (at: number, way: number, call: number) => {
    const sailed = smooth(seg(at, SAILS_AT, DOCKS_AT))
    const afloat = afloatAt(at) * way
    const { thing } = ship

    ROUTE.getPointAt(sailed, spot)
    ROUTE.getTangentAt(sailed, along)

    const water = floats(spot.x, spot.z, at)

    const pitch =
      floats(spot.x + along.x * 0.4, spot.z + along.z * 0.4, at) -
      floats(spot.x - along.x * 0.4, spot.z - along.z * 0.4, at)

    // The horn: the ship shakes before it leaves.
    const horn = Math.sin(at / 38) * Math.sin(seg(at, 0, 700) * Math.PI) * 0.03
    const nudge = Math.sin(call * Math.PI * 4) * (1 - call) * 0.05
    const home = seg(at, RETURNS_AT, RETURNS_AT + RETURN_MS)

    spot.y = water - 0.07
    spot.sub(bench)
    thing.position.lerpVectors(ship.home, spot, afloat)
    thing.position.y += leapAt(at) * 0.55 * way
    thing.rotation.set(
      0,
      Math.atan2(-along.z, along.x) * way * (1 - smooth(home)),
      Math.atan(pitch / 0.8) * afloat + horn * way + nudge
    )
    thing.scale.setScalar(mix(1, SCALE, afloat))
    ship.shade(afloat)
    thing.updateWorldMatrix(true, false)

    // The old containers go down into the ship, and make place for the new ones.
    const sunk =
      smooth(seg(at, LEAPS_AT + 700, LEAPS_AT + 1300)) *
      (1 - land(seg(at, RETURNS_AT + 1000, RETURNS_AT + 1600)))

    cargo.thing.scale.y = Math.max(0.001, 1 - sunk * way)
    cargo.thing.visible = sunk * way < 0.98
  }

  const poseCrab = (at: number, way: number) => {
    const { home, thing } = crab
    const boards = smooth(seg(at, LOADED_BY - 250, LOADED_BY + 450))
    const leaves = smooth(seg(at, UNLOADS_AT - 700, UNLOADS_AT + 100))
    const aboard = boards * (1 - leaves) * way
    const glad = seg(at, DOCKS_AT, UNLOADS_AT - 700)

    const jumps =
      hop(boards) * 0.6 +
      hop(leaves) * 0.7 +
      Math.abs(Math.sin(glad * Math.PI * 2)) * 0.12

    // On top of the middle container.
    spot.set(0.03, 0.55, 0)
    ship.thing.localToWorld(spot)
    room.group.worldToLocal(spot)
    spot.sub(bench)
    thing.position.lerpVectors(home, spot, aboard)
    thing.position.y += jumps * way
    thing.rotation.y = mix(crab.turned, Math.PI / 4, aboard)
    thing.rotation.z =
      Math.sin(at / 210) * 0.08 * aboard * Number(at < UNLOADS_AT)
    thing.scale.setScalar(mix(1, 0.85, aboard))
    crab.shade(aboard)
  }

  const poseIsland = (at: number, way: number) => {
    const afloat = afloatAt(at, 350) * way

    spot.copy(ISLAND)
    spot.y = floats(ISLAND.x, ISLAND.z, at) - 0.01
    spot.sub(bench)
    palm.thing.position.lerpVectors(palm.home, spot, afloat)
    palm.thing.position.y += leapAt(at, 350) * 0.7 * way
    palm.thing.rotation.z = Math.sin(at / 480) * 0.05 * afloat
    palm.thing.scale.setScalar(mix(1, 1.3, afloat))
    palm.shade(afloat)
  }

  return {
    figure: keys.figure,
    ms: MS,
    outroAt: RETURNS_AT + 400,
    pose: ({ at, call, way }) => {
      last = at ?? last

      const now = way > 0 ? last : 0

      sea.pose(now, way)
      poseShip(now, way, call)
      keys.set(last, ship.thing.matrixWorld)
      poseCrab(now, way)
      poseIsland(now, way)
      poseBeacon(now, way)

      const { home, thing } = toolbox

      thing.position.y =
        home.y + Math.max(0, sea.heightAt(home.x, home.z, now) - 0.12) * way
    },
    shotAt: () => SHOT,
    // The ship is at the island and the light is green: what a visitor with less motion sees.
    stillAt: LIVES_AT + 700,
    target: () => cornersOf(ship.thing),
  } satisfies CutScene
}
