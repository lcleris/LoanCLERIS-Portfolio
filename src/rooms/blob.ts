import type { Texture } from "three"

import {
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three"

const SIZE = 128

const paint = () => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  canvas.width = SIZE
  canvas.height = SIZE

  if (pen) {
    const half = SIZE / 2
    const fade = pen.createRadialGradient(half, half, 0, half, half, half)

    fade.addColorStop(0, "white")
    fade.addColorStop(0.45, "rgb(255 255 255 / 0.6)")
    fade.addColorStop(1, "transparent")
    pen.fillStyle = fade
    pen.fillRect(0, 0, SIZE, SIZE)
  }

  return new CanvasTexture(canvas)
}

let picture: CanvasTexture | undefined

export const softDot = () => {
  picture ??= paint()

  return picture
}

// The soft shadow of a toy, which no bake holds: lay it on the ground, a hair above it.
export const createBlob = (
  width: number,
  depth = width,
  map: Texture = softDot()
) => {
  const blob = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshBasicMaterial({
      color: new Color(0x3a_1f_55),
      depthWrite: false,
      map,
      opacity: 0.45,
      transparent: true,
    })
  )

  blob.rotation.x = -Math.PI / 2

  return blob
}
