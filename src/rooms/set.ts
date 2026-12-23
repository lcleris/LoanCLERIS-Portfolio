import {
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from "three"

import { smooth } from "./journey"

export const GLOW_DISTANCE = 60

const spot = () => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  canvas.width = 256
  canvas.height = 256

  if (pen) {
    const fade = pen.createRadialGradient(128, 128, 0, 128, 128, 128)

    for (let i = 0; i <= 8; i += 1) {
      const alpha = Math.round((1 - smooth(i / 8)) * 100)

      fade.addColorStop(
        i / 8,
        `color-mix(in srgb, white ${alpha}%, transparent)`
      )
    }

    pen.fillStyle = fade
    pen.fillRect(0, 0, 256, 256)
  }

  return new CanvasTexture(canvas)
}

export const createSet = (canvas: HTMLCanvasElement) => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
  const scene = new Scene()
  const camera = new PerspectiveCamera(20, 1, 1, 80)
  const world = new Group()
  const sun = new DirectionalLight(0xff_f0_e0, 1.95)
  const soft = spot()

  const glow = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ depthWrite: false, map: soft, transparent: true })
  )

  const under = new Mesh(
    new PlaneGeometry(9, 9),
    new MeshBasicMaterial({
      color: 0x14_08_2a,
      depthWrite: false,
      map: soft,
      transparent: true,
    })
  )

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  sun.position.set(3.4, 6.2, 3.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.002
  Object.assign(sun.shadow.camera, {
    bottom: -3,
    far: 14,
    left: -3,
    near: 1,
    right: 3,
    top: 3,
  })
  world.add(sun, sun.target)
  under.rotation.x = -Math.PI / 2
  under.position.y = -0.75
  under.renderOrder = -1
  glow.position.z = -GLOW_DISTANCE
  glow.renderOrder = -2
  camera.add(glow)
  scene.add(
    new HemisphereLight(0xe6_dc_ff, 0xff_c9_d8, 2.32),
    world,
    under,
    camera
  )

  return { camera, glow, renderer, scene, under, world }
}
