import type { Group } from "three"

import {
  AdditiveBlending,
  BackSide,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from "three"

import { softDot } from "./blob"
import { land, noise, seg, smooth } from "./journey"
import { HEART } from "./reactor-keys"

const BLUE = 0x1f_a2_ff
const PALE = 0x9a_ec_ff
const CORE = 0xff_f6_d0
const FIRE = 0xff_9d_2e

const POOL = new Vector3(0.12, 0.3, 0.12)
const POOL_REACH = 1.08
const BEAM = 1.9

const shine = (color: number) =>
  new SpriteMaterial({
    blending: AdditiveBlending,
    color,
    depthWrite: false,
    map: softDot(),
    transparent: true,
  })

const glass = (color: number) =>
  new MeshBasicMaterial({
    blending: AdditiveBlending,
    color,
    depthWrite: false,
    side: DoubleSide,
    transparent: true,
  })

// The light that stands in the pool: strong at the water, and gone at its top.
const beamLight = () =>
  new ShaderMaterial({
    blending: AdditiveBlending,
    depthWrite: false,
    fragmentShader:
      "varying float up;uniform float power;void main(){gl_FragColor=vec4(.12,.62,1.,power*pow(1.-up,2.2));\n#include <colorspace_fragment>\n}",
    side: BackSide,
    transparent: true,
    uniforms: { power: { value: 0 } },
    vertexShader:
      "varying float up;void main(){up=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  })

// The blue of the water when the reactor runs, and the bubbles that come up through it.
export const createPool = (group: Group) => {
  const water = new Mesh(new CircleGeometry(POOL_REACH, 64), glass(BLUE))
  const beam = beamLight()
  const halo = new Sprite(shine(BLUE))

  const column = new Mesh(
    new CylinderGeometry(POOL_REACH * 1.12, POOL_REACH, BEAM, 64, 1, true),
    beam
  )

  const ripples = Array.from({ length: 3 }, () => {
    const ripple = new Mesh(new RingGeometry(0.94, 1, 64), glass(PALE))

    ripple.rotation.x = -Math.PI / 2
    ripple.position.copy(POOL)
    ripple.position.y += 0.01
    group.add(ripple)

    return ripple
  })

  const bubble = new IcosahedronGeometry(0.05, 2)

  const bubbles = Array.from({ length: 22 }, () => {
    const mesh = new Mesh(
      bubble,
      new MeshLambertMaterial({ color: PALE, opacity: 0.8, transparent: true })
    )

    group.add(mesh)

    return mesh
  })

  water.rotation.x = -Math.PI / 2
  water.position.copy(POOL)
  column.position.copy(POOL)
  column.position.y += BEAM / 2
  halo.position.copy(POOL)
  halo.scale.set(5, 3.4, 1)
  // It faces the page, and would cut the water in two.
  halo.material.depthTest = false
  group.add(water, column, halo)

  return (at: number, power: number) => {
    const breath = 0.9 + Math.sin(at / 240) * 0.1

    water.material.opacity = power * 0.6 * breath
    halo.material.opacity = power * 0.36 * breath

    if (beam.uniforms.power) {
      beam.uniforms.power.value = power * 0.75 * breath
    }

    for (const [i, ripple] of ripples.entries()) {
      const spread = (at / 1500 + i / ripples.length) % 1

      ripple.scale.setScalar(Math.max(0.01, spread * POOL_REACH))
      ripple.material.opacity = power * (1 - spread) * 0.7
    }

    for (const [i, mesh] of bubbles.entries()) {
      const rise = (at / (900 + noise(i, 41) * 700) + noise(i, 42)) % 1
      const turn = noise(i, 43) * Math.PI * 2
      const reach = Math.sqrt(noise(i, 44)) * 0.92
      const size = Math.sin(rise * Math.PI) * power * (0.6 + noise(i, 45))

      mesh.visible = size > 0.02
      mesh.position.set(
        POOL.x + Math.cos(turn) * reach,
        POOL.y + rise * 0.5 * power,
        POOL.z + Math.sin(turn) * reach
      )
      mesh.scale.setScalar(size)
    }
  }
}

// The star that is born over the pool, and the ring its birth sends across the room.
export const createStar = (group: Group) => {
  const core = new Mesh(
    new SphereGeometry(0.3, 32, 24),
    new MeshBasicMaterial({ color: CORE })
  )

  const fire = new Sprite(shine(FIRE))
  const light = new Sprite(shine(CORE))
  const wave = new Mesh(new RingGeometry(0.86, 1, 96), glass(PALE))

  for (const part of [core, fire, light, wave]) {
    part.position.copy(HEART)
    group.add(part)
  }

  wave.rotation.x = -Math.PI / 2

  return (at: number, born: number, gone: number) => {
    const age = land(seg(at, born, born + 500))
    const life = age * (1 - smooth(seg(at, gone, gone + 700)))
    const breath = 1 + Math.sin(at / 210) * 0.05
    const flash = 1 - seg(at, born, born + 700)
    const spread = seg(at, born, born + 1100)

    core.visible = life > 0.01
    core.scale.setScalar(Math.max(0.001, life * breath))
    fire.scale.setScalar(Math.max(0.001, life * 2.5 * breath))
    fire.material.opacity = 0.7 * life
    light.scale.setScalar(Math.max(0.001, life * (1.1 + flash * flash * 5)))
    light.material.opacity = life * 0.7
    wave.visible = spread > 0 && spread < 1
    wave.scale.setScalar(Math.max(0.01, 0.2 + (1 - (1 - spread) ** 3) * 2))
    wave.material.opacity = (1 - spread) * 0.9
  }
}

const STACK = new Vector3(1.62, 1.44, -1.6)

// What comes out of the little cooling tower on the cabinet.
export const createSteam = (group: Group) => {
  const cloud = new IcosahedronGeometry(0.13, 2)

  const clouds = Array.from({ length: 9 }, () => {
    const mesh = new Mesh(cloud, new MeshLambertMaterial({ transparent: true }))

    group.add(mesh)

    return mesh
  })

  return (at: number, power: number) => {
    for (const [i, mesh] of clouds.entries()) {
      const rise = (at / 1300 + i / clouds.length) % 1

      mesh.visible = power > 0.01
      mesh.position.set(
        STACK.x + (noise(i, 46) - 0.5) * 0.25 * rise,
        STACK.y + rise * 1.1,
        STACK.z + (noise(i, 47) - 0.5) * 0.25 * rise
      )
      mesh.scale.setScalar((0.5 + rise * 1.2) * power)
      mesh.material.opacity = Math.sin(rise * Math.PI) * 0.85
    }
  }
}
