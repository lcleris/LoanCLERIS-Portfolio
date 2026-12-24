import type { Vector3 } from "three"

import { Color, InstancedMesh, MeshLambertMaterial, Object3D } from "three"

import { mix, noise, seg, smooth } from "./journey"
import { keycap } from "./key-cloud"

const ROWS = 18
const CELL = 0.213
const TALL = 0.42

const DEEP = new Color(0x1f_6f_d8)
const LIGHT = new Color(0x6f_cb_f5)
const FOAM = new Color(0xf4_fb_ff)
const LIVE = new Color(0x2f_ec_90)

const FLOODS_AT = 500

interface Ring {
  from: Vector3
  // Milliseconds since it left.
  since: number
}

// A ring that runs out from a point, and how strong it is there.
const ringAt = (x: number, z: number, { from, since }: Ring) => {
  const seconds = since / 1000
  const away = Math.hypot(x - from.x, z - from.z) - seconds * 2.1

  return since > 0
    ? Math.exp(-((away / 0.26) ** 2)) * Math.max(0, 1 - seconds / 2.2)
    : 0
}

const swellAt = (x: number, z: number, at: number) => {
  const time = at / 1000

  return (
    Math.sin(x * 1.9 + time * 2.1) * 0.04 +
    Math.sin(z * 2.4 - time * 1.7 + x) * 0.035
  )
}

interface Tides {
  drainsAt: number
  // The ship falls into the water, and later the island goes live.
  livesAt: number
  live: Vector3
  splash: Vector3
  splashesAt: number
}

// A floor of waves, one key wide each, that comes up from under the room.
export const createSea = (parent: Object3D, tides: Tides) => {
  const sea = new InstancedMesh(
    keycap(),
    new MeshLambertMaterial(),
    ROWS * ROWS
  )

  const one = new Object3D()
  const colour = new Color()

  const levelAt = (x: number, z: number, at: number) => {
    const wait = Math.hypot(x + 0.9, z + 0.6) * 260

    return (
      smooth(seg(at, FLOODS_AT + wait, FLOODS_AT + wait + 700)) *
      (1 -
        smooth(
          seg(
            at,
            tides.drainsAt + wait * 0.6,
            tides.drainsAt + wait * 0.6 + 900
          )
        ))
    )
  }

  const ringsAt = (x: number, z: number, at: number) => ({
    live: ringAt(x, z, { from: tides.live, since: at - tides.livesAt }),
    splash: ringAt(x, z, { from: tides.splash, since: at - tides.splashesAt }),
  })

  // The top of the water.
  const heightAt = (x: number, z: number, at: number) => {
    const { live, splash } = ringsAt(x, z, at)

    return mix(
      -0.08,
      0.25 + swellAt(x, z, at) + live * 0.1 + splash * 0.14,
      levelAt(x, z, at)
    )
  }

  sea.frustumCulled = false
  sea.receiveShadow = true
  parent.add(sea)

  return {
    heightAt,
    pose: (at: number, way: number) => {
      sea.visible = way > 0 && at > FLOODS_AT

      if (!sea.visible) {
        return
      }

      for (let i = 0; i < ROWS * ROWS; i += 1) {
        const x = ((i % ROWS) - (ROWS - 1) / 2) * CELL
        const z = (Math.floor(i / ROWS) - (ROWS - 1) / 2) * CELL
        const top = mix(-0.08, heightAt(x, z, at), way)
        const { live, splash } = ringsAt(x, z, at)
        const crest = seg(swellAt(x, z, at) + noise(i, 171) * 0.03, -0.06, 0.09)

        colour
          .lerpColors(DEEP, LIGHT, crest)
          .lerp(FOAM, Math.min(1, splash + seg(crest, 0.88, 1) * 0.45))
          .lerp(LIVE, Math.min(1, live * 1.4))
        one.position.set(x, top - TALL / 2, z)
        // Wider than its place: a key is narrow at its top, and the floor would show between two.
        one.scale.set(CELL * 1.12, TALL, CELL * 1.12)
        one.updateMatrix()
        sea.setMatrixAt(i, one.matrix)
        sea.setColorAt(i, colour)
      }

      sea.instanceMatrix.needsUpdate = true

      if (sea.instanceColor) {
        sea.instanceColor.needsUpdate = true
      }
    },
  }
}
