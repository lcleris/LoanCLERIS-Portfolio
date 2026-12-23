import type { RoomName } from "./stops"
import type { WebGLRenderer } from "three"

import {
  Color,
  Group,
  ImageBitmapLoader,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
} from "three"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import { land, seg, smooth } from "./journey"
import { createSign } from "./signs"

const FILES = import.meta.glob<string>("../../assets/rooms/*", {
  eager: true,
  import: "default",
  query: "?url",
})

export const fileOf = (name: string) => {
  const url = FILES[`../../assets/rooms/${name}`]

  if (url === undefined) {
    throw new Error(`No file for ${name}`)
  }

  return url
}

const WALL_VERTEX =
  "varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"

const WALL_FRAGMENT =
  "varying vec2 at;uniform sampler2D full,empty;uniform float furnished,shown;uniform vec3 tint;void main(){vec3 light=mix(texture2D(empty,at).rgb,texture2D(full,at).rgb,furnished)*tint;gl_FragColor=vec4(light,shown);\n#include <colorspace_fragment>\n}"

export const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

// A bitmap is decoded off the main thread. An <img> is decoded when it is sent to the graphics
// card, which stops the page for up to 100 ms.
export const pictures = new ImageBitmapLoader().setOptions({
  colorSpaceConversion: "none",
  premultiplyAlpha: "none",
})

export const createPicture = () => {
  const texture = new Texture<ImageBitmap>()

  // The models follow glTF, where a picture starts at its top left corner.
  texture.flipY = false
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  return texture
}

export interface Standing {
  floor: number
  go: number
  land: number
  onTop: boolean
  walls: number
  // The one thing that stays when the rest goes.
  stays?: string
}

export interface Room {
  fill: () => Promise<void>
  group: Group
  part: (name: string) => Group["children"][number] | undefined
  release: () => void
  stand: (standing: Standing) => void
  tint: (tint: Color) => void
}

const WALLS = ["right", "left"]

export const loadRoom = async (
  renderer: WebGLRenderer,
  name: RoomName,
  label: string
) => {
  const full = createPicture()
  const empty = createPicture()
  const things = createPicture()
  const display = name === "desk" ? createPicture() : null

  const files = new Map([
    [`${name}-shell.webp`, full],
    [`${name}-empty.webp`, empty],
    [`${name}-things.webp`, things],
  ])

  if (display) {
    files.set("desk-display.webp", display)
  }

  const fetchPictures = async () => {
    await Promise.all(
      [...files].map(async ([file, texture]) => {
        texture.image = await pictures.loadAsync(fileOf(file))
        texture.needsUpdate = true
        renderer.initTexture(texture)
      })
    )
  }

  const [model] = await Promise.all([
    gltf.loadAsync(fileOf(`${name}.glb`)),
    fetchPictures(),
    document.fonts
      .load('600 100px "Atkinson Hyperlegible Next"')
      .catch(() => null),
  ])

  const group = new Group()
  const furniture = new MeshBasicMaterial({ map: things })
  const tint = new Color(1, 1, 1)

  const walls = new ShaderMaterial({
    fragmentShader: WALL_FRAGMENT,
    transparent: true,
    uniforms: {
      empty: { value: empty },
      full: { value: full },
      furnished: { value: 1 },
      shown: { value: 1 },
      tint: { value: tint },
    },
    vertexShader: WALL_VERTEX,
  })

  const ground = walls.clone()

  // `clone` copies the uniforms: the ground shares the pictures and the tint, not the fade.
  Object.assign(ground.uniforms, {
    empty: walls.uniforms.empty,
    full: walls.uniforms.full,
    furnished: walls.uniforms.furnished,
    tint: walls.uniforms.tint,
  })
  group.add(...model.scene.children)

  const materials = new Map([
    ["floor", ground],
    ["left", walls],
    ["right", walls],
  ])

  const screen = display && new MeshBasicMaterial({ map: display })

  group.traverse((item) => {
    if (item instanceof Mesh) {
      const owner = item.parent?.name ?? ""

      item.material =
        materials.get(owner) ??
        (owner === "display" && screen ? screen : furniture)
    }
  })

  const floor = group.getObjectByName("floor")

  const standing = group.children.filter(
    (item) => !(item.name === "floor" || WALLS.includes(item.name))
  )

  const sign = createSign(name, label)

  group.getObjectByName("right")?.add(sign.group)

  const sendSign = () => {
    for (const texture of sign.textures) {
      renderer.initTexture(texture)
    }
  }

  const stand = ({
    floor: shown,
    go,
    land: landed,
    onTop,
    stays,
    walls: up,
  }: Standing) => {
    const furnished =
      smooth(seg(landed, 0.25, 1)) * (1 - smooth(seg(go, 0.05, 0.75)))

    for (const material of [walls, ground]) {
      const { uniforms } = material

      if (uniforms.furnished) {
        uniforms.furnished.value = furnished
      }
    }

    sign.light(landed, go)

    if (ground.uniforms.shown) {
      ground.uniforms.shown.value = shown
    }

    if (floor) {
      floor.visible = shown > 0.001
      floor.traverse((item) => {
        item.renderOrder = onTop ? -0.4 : -0.5
      })
    }

    for (const wall of WALLS) {
      const item = group.getObjectByName(wall)

      if (item) {
        item.visible = up > 0.001
        item.scale.y = Math.max(up, 0.001)
      }
    }

    for (const [i, item] of standing.entries()) {
      const wait = i / Math.max(1, standing.length - 1)

      const size =
        land(seg(landed, wait * 0.5, wait * 0.5 + 0.45)) *
        (item.name === stays
          ? 1
          : 1 - smooth(seg(go, (1 - wait) * 0.35, (1 - wait) * 0.35 + 0.6)))

      item.visible = size > 0.002
      item.scale.setScalar(Math.max(size, 0.001))
    }
  }

  sendSign()

  const room: Room = {
    fill: async () => {
      await fetchPictures()
      sendSign()
    },
    group,
    part: (part) => group.getObjectByName(part),
    release: () => {
      group.visible = false

      for (const texture of sign.textures) {
        texture.dispose()
      }

      for (const texture of files.values()) {
        texture.dispose()
        texture.image.close()
      }
    },
    stand,
    tint: (next) => {
      tint.copy(next)
      furniture.color.copy(next)
    },
  }

  return room
}
