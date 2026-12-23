import type { Room } from "./room"
import type { RoomName } from "./stops"
import type { BufferGeometry, Object3D } from "three"

import {
  CylinderGeometry,
  Euler,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from "three"

import { mix, noise, seg, smooth } from "./journey"
import { TOSS_RATE } from "./keys"

interface Moment {
  landed: number
  pointer: number
  time: number
}

export type Life = (moment: Moment) => void

const watch =
  (room: Room, reach: number, name: string) =>
  ({ pointer, time }: Moment) => {
    const head = room.part(name)

    if (head) {
      head.rotation.y = pointer * reach + Math.sin(time * 0.5) * 0.1
      head.rotation.z = Math.sin(time * 0.7) * 0.04
    }
  }

interface Nap {
  body: string
  /** Seconds between two stretches, and before the first. */
  every: number
  first: number
  head: string
  /** The head at the end of a stretch: how far it moves, and how it is turned. */
  moves: [number, number, number]
  /** How far the head follows the pointer. */
  reach: number
  turns: [number, number, number]
}

/** A cat asleep: it breathes, flicks its tail, and stretches from time to time. */
const nap = (
  room: Room,
  { body, every, first, head, moves, reach, turns }: Nap
) => {
  const cat = room.part(body)
  const face = room.part(head)
  const forms: { amounts: number[]; places: Record<string, number> }[] = []

  cat?.traverse((item) => {
    if (item instanceof Mesh) {
      const { morphTargetDictionary, morphTargetInfluences } = item

      if (morphTargetDictionary && morphTargetInfluences) {
        forms.push({
          amounts: morphTargetInfluences,
          places: morphTargetDictionary,
        })
      }
    }
  })

  const rest = face?.position.clone() ?? new Vector3()
  const asleep = face?.quaternion.clone() ?? new Quaternion()
  const awake = new Quaternion().setFromEuler(new Euler(...turns))
  const reached = new Vector3(...moves).add(rest)

  return ({ pointer, time }: Moment) => {
    const at = (time + every - first) % every
    const stretch = smooth(seg(at, 0, 1.2)) * (1 - smooth(seg(at, 2.6, 4)))
    const flicks = Math.sin(seg((time + first) % 7, 0, 1.6) * Math.PI)

    const pose = {
      flick: flicks * (0.7 + 0.3 * Math.sin(time * 7)) * (1 - stretch),
      stretch,
    }

    cat?.scale.set(1, 1 + Math.sin(time * 1.7 + first) * 0.022, 1)

    for (const { amounts, places } of forms) {
      for (const [name, amount] of Object.entries(pose)) {
        const place = places[name]

        if (place !== undefined) {
          amounts[place] = amount
        }
      }
    }

    face?.position.lerpVectors(rest, reached, stretch)
    face?.quaternion.slerpQuaternions(asleep, awake, stretch)
    face?.rotateY(pointer * reach + Math.sin(time * 0.5) * 0.06)
  }
}

const SHIFT = 18

/** Loan greets the visitor, turns to the desk to type, which shows the back of the chair, and returns. */
const office = (room: Room) => {
  const looks = [
    watch(room, 0.5, "face"),
    nap(room, {
      body: "luna",
      every: 21,
      first: 5,
      head: "luna-head",
      moves: [0.03, 0.09, 0.03],
      reach: 0.1,
      turns: [-0.35, 0.1, -0.2],
    }),
    nap(room, {
      body: "cat",
      every: 26,
      first: 11,
      head: "head",
      moves: [0, -0.02, 0.05],
      reach: 0.5,
      turns: [-0.5, 0, 0],
    }),
  ]

  const chair = room.part("chair")
  const forearm = room.part("forearm")

  return (moment: Moment) => {
    const at = moment.time % SHIFT
    const works = smooth(seg(at, 8, 9.6)) * (1 - smooth(seg(at, 15, 16.6)))
    const greets = seg(at, 0.6, 1) * (1 - seg(at, 3.4, 4))

    for (const look of looks) {
      look(moment)
    }

    if (chair) {
      chair.rotation.y = works * 2.7 + moment.pointer * 0.2 * (1 - works)
    }

    if (forearm) {
      forearm.rotation.x = works * (-1.35 + Math.sin(moment.time * 14) * 0.05)
      forearm.rotation.z = greets * Math.sin(moment.time * 9) * 0.28
    }
  }
}

const crane = (room: Room, key: BufferGeometry) => {
  const arm = room.part("jib")
  const start = arm?.rotation.y ?? 0
  const hook = new Group()
  const dark = new MeshLambertMaterial({ color: 0x2a_24_38 })
  const cable = new Mesh(new CylinderGeometry(0.008, 0.008, 1, 6), dark)
  const block = new Mesh(key, dark)
  const load = new Mesh(key, new MeshLambertMaterial({ color: 0xf2_56_8c }))

  block.scale.setScalar(0.13)
  load.scale.setScalar(0.2)
  load.castShadow = true
  hook.position.set(2.2, -0.08, 0)
  hook.add(cable, block, load)
  arm?.add(hook)

  return ({ landed, time }: Moment) => {
    const length =
      mix(0.35, 0.95, 0.5 + 0.5 * Math.sin(time * 0.5)) * mix(0.4, 1, landed) +
      0.15

    if (arm) {
      arm.rotation.y = start + Math.sin(time * 0.35) * 0.1 + (1 - landed) * 1.4
    }

    cable.scale.y = length
    cable.position.y = -length / 2
    block.position.y = -length
    load.position.y = -length - 0.2
    hook.rotation.z = Math.sin(time * 1.3) * 0.05
  }
}

const stove = (room: Room) => {
  const pan = room.part("skillet")
  const rest = pan?.position.y ?? 0

  const puffs = Array.from(
    { length: 6 },
    () =>
      new Mesh(
        new IcosahedronGeometry(0.1, 2),
        new MeshLambertMaterial({ transparent: true })
      )
  )

  room.group.add(...puffs)

  return ({ landed, time }: Moment) => {
    const tilt = Math.sin(seg((time * TOSS_RATE) % 1, 0, 0.22) * Math.PI) * 0.32

    if (pan) {
      pan.rotation.x = -tilt * 0.7
      pan.position.y = rest + tilt * 0.16
    }

    for (const [i, puff] of puffs.entries()) {
      const rise = (time * 0.28 + i / puffs.length) % 1

      puff.visible = landed > 0.9
      puff.position.set(
        -0.12 + Math.sin(rise * 5 + i) * 0.05,
        1.4 + rise * 0.62,
        -1.74
      )
      puff.scale.setScalar(0.35 + rise * 1.1)
      puff.material.opacity = Math.sin(rise * Math.PI) * 0.75
    }
  }
}

const turning =
  (part: Object3D | undefined, axis: "x" | "y" | "z", speed: number) =>
  ({ time }: Moment) => {
    if (part) {
      part.rotation[axis] = time * speed
    }
  }

const PETALS = 26

const garden = (room: Room) => {
  const petals = new InstancedMesh(
    new PlaneGeometry(0.07, 0.05),
    new MeshBasicMaterial({ color: 0xff_b7_c9, side: 2 }),
    PETALS
  )

  const petal = new Group()
  const matrix = new Matrix4()

  const sleeps = nap(room, {
    body: "cat",
    every: 17,
    first: 6,
    head: "head",
    moves: [0, 0.07, 0.05],
    reach: 0.6,
    turns: [-0.55, 0, 0],
  })

  petals.frustumCulled = false
  room.group.add(petals)

  return (moment: Moment) => {
    sleeps(moment)

    for (let i = 0; i < PETALS; i += 1) {
      const fall = (moment.time * (0.07 + noise(i, 1) * 0.05) + noise(i, 2)) % 1
      const drift = Math.sin(moment.time * 0.9 + i) * 0.16

      petal.position.set(
        -1.7 + noise(i, 3) * 1.5 + fall * 1.5 + drift,
        mix(2.1, 0.04, fall),
        -1.1 + noise(i, 4) * 1.7 + fall * 0.5
      )
      petal.rotation.set(fall * 14 + i, fall * 9, i)
      petal.scale.setScalar(moment.landed * Math.min(1, (1 - fall) * 8))
      petal.updateMatrix()
      petals.setMatrixAt(i, matrix.copy(petal.matrix))
    }

    petals.instanceMatrix.needsUpdate = true
  }
}

export const LIVES: Partial<
  Record<RoomName, (room: Room, key: BufferGeometry) => Life>
> = {
  contact: garden,
  desk: office,
  orano: (room) => turning(room.part("wheel"), "y", 0.35),
  school: (room) => turning(room.part("earth"), "y", 0.5),
  tf1: stove,
  vertuoza: crane,
}
