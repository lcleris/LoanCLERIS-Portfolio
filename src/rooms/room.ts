import type { RoomName } from "./stops"
import type { Texture, WebGLRenderer } from "three"

import {
  CanvasTexture,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
} from "three"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import { land, seg, smooth } from "./journey"
import { ROOMS } from "./stops"

const FILES = import.meta.glob<string>("../../assets/rooms/*", {
  eager: true,
  import: "default",
  query: "?url",
})

const fileOf = (name: string) => {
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

const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const pictures = new TextureLoader()

const picture = async (name: string) => {
  const texture = await pictures.loadAsync(fileOf(name))

  // The models follow glTF, where a picture starts at its top left corner.
  texture.flipY = false
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  return texture
}

const paintSign = (number: number, name: string) => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  canvas.width = 1024
  canvas.height = 512

  if (pen) {
    pen.fillStyle = "white"
    pen.font = "600 330px Geist, system-ui, sans-serif"
    pen.letterSpacing = "-18px"
    pen.fillText(String(number).padStart(2, "0"), 10, 270)
    pen.font = "600 104px Geist, system-ui, sans-serif"
    pen.letterSpacing = "-4px"
    pen.fillText(name, 22, 390)
  }

  const texture = new CanvasTexture(canvas)

  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  return new Mesh(
    new PlaneGeometry(1.9, 0.95),
    new MeshBasicMaterial({
      depthWrite: false,
      map: texture,
      opacity: 0.9,
      transparent: true,
    })
  )
}

export interface Standing {
  floor: number
  go: number
  land: number
  onTop: boolean
  walls: number
}

export interface Room {
  bornAt: number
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
  sign: { name: string; number: number }
) => {
  const [model, full, empty, things, display] = await Promise.all([
    gltf.loadAsync(fileOf(`${name}.glb`)),
    picture(`${name}-shell.webp`),
    picture(`${name}-empty.webp`),
    picture(`${name}-things.webp`),
    name === "desk" ? picture("desk-display.webp") : null,
    // Without Geist the sign is painted in the next font: a font never stops a room.
    document.fonts.load("600 100px Geist").catch(() => null),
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
  const textures: Texture[] = [full, empty, things]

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

  if (display) {
    textures.push(display)
  }

  const floor = group.getObjectByName("floor")

  const standing = group.children.filter(
    (item) => !(item.name === "floor" || WALLS.includes(item.name))
  )

  const paint = paintSign(sign.number, sign.name)
  const { scale, x, y } = ROOMS[name].sign

  paint.position.set(x, y, 0.125)
  paint.scale.setScalar(scale)
  paint.renderOrder = 2
  group.getObjectByName("right")?.add(paint)

  for (const texture of textures) {
    renderer.initTexture(texture)
  }

  const stand = ({
    floor: shown,
    go,
    land: landed,
    onTop,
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
        (1 - smooth(seg(go, (1 - wait) * 0.35, (1 - wait) * 0.35 + 0.6)))

      item.visible = size > 0.002
      item.scale.setScalar(Math.max(size, 0.001))
    }
  }

  const room: Room = {
    bornAt: performance.now(),
    group,
    part: (part) => group.getObjectByName(part),
    release: () => {
      for (const texture of textures) {
        texture.dispose()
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
