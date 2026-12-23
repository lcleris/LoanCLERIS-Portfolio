import { expect, test } from "bun:test"

import { Group, PerspectiveCamera, Vector3 } from "three"

import { createPlayer } from "./act"
import { point } from "./camera"
import { createDrawers, frontOf } from "./drawers"
import { createSpectre } from "./spectre"

const cabinet = () => {
  const part = new Group()
  const drawer = new Group()
  const player = createPlayer(() => {})
  const ghost = createSpectre(part, drawer)

  const show = (now: number, still = false) => {
    player.step(now, still)
    player.pose(1, now / 1000)
  }

  return { drawer, ghost, player, show }
}

test("only a click on the Spectre starts the return early", () => {
  const { drawer, ghost, player, show } = cabinet()
  const { target } = ghost.recall

  player.play(ghost, 0)
  show(2500)
  const start = target.position.clone()

  player.cut(2500)
  show(3500)
  const caught = target.position.clone()

  expect(caught.distanceTo(start)).toBeGreaterThan(0.1)
  expect(drawer.position.z).toBeGreaterThan(0)

  player.cut(3500, true)
  show(3500)
  expect(target.position.equals(caught)).toBe(true)

  show(3920)
  expect(target.position.distanceTo(caught)).toBeGreaterThan(0.1)
  player.cut(4000, true)
  show(4600)
  expect(player.playing()).toBeUndefined()
  expect(drawer.position.z).toBe(0)
  expect(target.visible).toBe(false)
})

test("the Spectre flies home on its own and unlocks the other drawers", () => {
  const { drawer, ghost, player, show } = cabinet()
  const { target } = ghost.recall
  player.play(ghost, 500)
  show(6700)
  const start = target.position.clone()
  show(7100)
  expect(target.position.distanceTo(start)).toBeGreaterThan(0.1)
  expect(target.scale.x).toBeLessThan(0.8)
  player.cut(7100, true)
  show(7750)
  expect(target.visible).toBe(false)
  expect(drawer.position.z).toBe(0)
  expect(player.playing()).toBeUndefined()

  player.play(ghost, 8000)
  show(16_000)
  expect(player.playing()).toBeUndefined()
})

test("the Spectre also times out when shown as a still", () => {
  const { ghost, player, show } = cabinet()
  player.play(ghost, 0)
  show(100, true)
  show(4000, true)
  expect(player.playing()).toBeUndefined()
})

test("reduced motion and keyboard activation let the visitor dismiss the still pose", () => {
  for (const still of [true, false]) {
    const { drawer, ghost, player, show } = cabinet()
    player.play(ghost, 0, !still)
    show(10, still)
    const start = ghost.recall.target.position.clone()
    show(3000, still)
    expect(player.playing()).toBe(ghost)
    expect(ghost.recall.target.position.equals(start)).toBe(true)
    player.cut(3000, true)
    show(3001, still)
    expect(drawer.position.z).toBe(0)
    expect(player.playing()).toBeUndefined()
  }
})

test("the middle drawer restores the arm and chair on interruption and can replay", () => {
  const arm = new Group()
  const chair = new Group()
  const face = new Group()
  const drawer = new Group()

  const body = new Group()

  const parts = new Map([
    ["loan", body],
    ["forearm", arm],
    ["chair", chair],
    ["face", face],
  ])

  const drawers = createDrawers((name) => parts.get(name) ?? drawer)
  chair.add(drawers.group)
  const act = drawers.open("drawer-2")

  expect(act.figure).toBeUndefined()
  expect(act.mood?.(2400)).toMatchObject({ away: 0, keys: 0 })

  for (const at of [2400, 7700, 9460, 9980]) {
    act.pose({ at, here: 1, time: at / 1000 })
    expect(drawer.position.z).toBeGreaterThan(0)
    expect(arm.rotation.x).not.toBe(0)
    // The finishing lunge bends the knees while both feet stay on the rug.
    expect(body.position.y).toBeWithin(0.2, 0.38)
    expect(body.position.z).toBeLessThan(-0.9)
    act.rest()
    expect(body.position.length()).toBeCloseTo(0)
    expect(arm.rotation.x).toBeCloseTo(0)
    expect(chair.rotation.y).toBeCloseTo(0)
    expect(drawer.position.z).toBe(0)
    expect(drawers.open("drawer-2")).toBe(act)
  }

  drawers.stop()
  expect(drawers.group.parent).toBeNull()
})

test("drawer buttons cover only the fronts, even when the cabinet moves", () => {
  const cabinetGroup = new Group()
  const drawer = new Group()
  cabinetGroup.add(drawer)
  cabinetGroup.position.set(1.42, 0, -1.42)
  drawer.position.y = 0.315
  const view = { height: 844, narrow: true, width: 390 }
  const camera = new PerspectiveCamera(20, view.width / view.height, 1, 80)

  point(camera, {
    ...view,
    lean: { x: 0, y: 0 },
    leg: { from: 0, to: 1, way: 0 },
  })
  camera.updateMatrixWorld()
  const corners = frontOf(drawer, camera, view)
  expect(corners).toHaveLength(4)

  for (const corner of corners) {
    expect(corner.z).toBeCloseTo(-0.907)
    expect(corner.y).toBeWithin(0.3, 0.55)
  }

  const screen = corners.map((corner) => corner.project(camera))
  const xs = screen.map((corner) => (corner.x * view.width) / 2)
  const ys = screen.map((corner) => (corner.y * view.height) / 2)
  expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThanOrEqual(44)
  expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThanOrEqual(44)
})

test("Loan turns from the monitor before rising, tracks the sphere and meets each shot", () => {
  const foot = new Group()
  const chair = new Group()
  const body = new Group()
  const face = new Group()
  const arm = new Group()
  const drawer = new Group()
  foot.position.set(-0.92, 0, 0.02)
  foot.rotation.y = (-143 * Math.PI) / 180
  face.position.set(0, 1.18, 0.07)
  arm.position.set(0.44, 1.02, 0.03)
  foot.add(chair)
  chair.add(body)
  body.add(face, arm)

  const parts = new Map([
    ["loan", body],
    ["forearm", arm],
    ["chair", chair],
    ["face", face],
  ])

  const drawers = createDrawers((name) => parts.get(name) ?? drawer)
  const act = drawers.open("drawer-2")
  const sphere = drawers.group.getObjectByName("training-sphere")
  const hilt = drawers.group.getObjectByName("saber-hilt")
  const sparks = drawers.group.getObjectByName("sparks")

  if (!sphere || !hilt || !sparks) {
    throw new Error("Missing duel props")
  }

  for (const seated of [2.7, 0]) {
    const guards = new Set<number>()

    for (const at of [490, 2440, 3260, 4080, 5150, 5970, 6790, 9460]) {
      chair.rotation.y = seated
      act.pose({ at, here: 1, time: at / 1000 })
      const look = face.worldToLocal(sphere.getWorldPosition(new Vector3()))
      look.y -= 0.19
      expect(look.normalize().z).toBeLessThan(-0.97)

      if (at === 490) {
        expect(body.position.y).toBe(0)
        continue
      }

      const contact = hilt.worldToLocal(sparks.getWorldPosition(new Vector3()))
      expect(Math.hypot(contact.x, contact.z)).toBeCloseTo(0)
      expect(contact.y).toBeWithin(0.17, 1.34)
      expect(sparks.visible).toBe(true)

      if (at === 9460) {
        expect(sphere.position.distanceTo(sparks.position)).toBeCloseTo(0)
      } else {
        guards.add(Math.round(hilt.rotation.z * 100))
      }
    }

    expect(guards.size).toBe(6)
    act.rest()
    expect(chair.rotation.y).toBeCloseTo(seated)
    expect(chair.rotation.x).toBe(0)
    expect(chair.rotation.z).toBe(0)
  }
})
