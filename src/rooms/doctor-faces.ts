import type { Object3D } from "three"

import {
  Color,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three"

import { seg, smooth } from "./journey"
import { piece } from "./toys"

const ILL = { glass: new Color(0x6e_0a_1c), ink: new Color(0xff_6a_5e) }
const WELL = { glass: new Color(0x06_5a_3c), ink: new Color(0x7d_ff_b8) }

const DOTS = 15
const DOT = 0.026
const EYES = [-0.068, 0.068]

interface Mood {
  // From 0, ill and sad, to 1, well and glad.
  healed: number
  // How far the screen has opened on the face.
  open: number
}

// The face of a computer, drawn with the big square dots of an old screen.
export const createFace = (computer: Object3D) => {
  const face = new Group()
  const glass = new MeshBasicMaterial()
  const ink = new MeshBasicMaterial()
  const one = new Group()

  const mouth = new InstancedMesh(
    new PlaneGeometry(DOT, DOT),
    new MeshBasicMaterial(),
    DOTS
  )

  piece(face, new PlaneGeometry(0.334, 0.234), glass)

  const eyes = EYES.map((x) =>
    piece(face, new PlaneGeometry(0.04, 0.066), ink, x, 0.036, 0.004)
  )

  // In front of the glass of models/rooms.py, desktop().
  face.position.set(0, 0.35, 0.218)
  mouth.frustumCulled = false
  face.add(mouth)
  computer.add(face)

  return (at: number, { healed, open }: Mood) => {
    const blink = 1 - Math.sin(seg((at / 2600) % 1, 0.9, 1) * Math.PI)
    const well = smooth(seg(healed, 0.7, 1))
    const smile = smooth(healed) * 2 - 1

    face.visible = open > 0.01
    face.scale.set(1, Math.max(0.01, open), 1)
    glass.color.lerpColors(ILL.glass, WELL.glass, well)
    ink.color.lerpColors(ILL.ink, WELL.ink, well)

    for (const eye of eyes) {
      eye.scale.y = Math.max(0.12, blink)
    }

    for (let i = 0; i < DOTS; i += 1) {
      const across = (i / (DOTS - 1)) * 2 - 1

      one.position.set(
        across * 0.09,
        -0.05 + smile * (across ** 2 - 0.5) * 0.06,
        0.004
      )
      one.updateMatrix()
      mouth.setMatrixAt(i, one.matrix)
      // The mouth fills with green as the fix comes in.
      mouth.setColorAt(i, healed * DOTS > i ? WELL.ink : ILL.ink)
    }

    mouth.instanceMatrix.needsUpdate = true

    if (mouth.instanceColor) {
      mouth.instanceColor.needsUpdate = true
    }
  }
}
