import type { Color, Object3D, WebGLRenderer } from "three"

import { Mesh, MeshBasicMaterial } from "three"

import { createPicture, fileOf, gltf, pictures } from "./room"

export interface CatModels {
  part: (name: string) => Object3D
  tint: (tint: Color) => void
}

// The two cats on their feet (models/cats.py). The room itself only has them asleep.
export const loadCats = async (renderer: WebGLRenderer) => {
  const picture = createPicture()

  const [{ scene }, image] = await Promise.all([
    gltf.loadAsync(fileOf("cats.glb")),
    pictures.loadAsync(fileOf("cats-things.webp")),
  ])

  const material = new MeshBasicMaterial({ map: picture })

  picture.image = image
  picture.needsUpdate = true
  renderer.initTexture(picture)

  scene.traverse((item) => {
    if (item instanceof Mesh) {
      item.material = material
    }
  })

  return {
    part: (name) => {
      const part = scene.getObjectByName(name)

      if (!part) {
        throw new Error(`No part of a cat named ${name}`)
      }

      return part
    },
    tint: (tint) => {
      material.color.copy(tint)
    },
  } satisfies CatModels
}
