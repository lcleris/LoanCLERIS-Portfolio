import type { Object3D, Texture } from "three"

import {
  CatmullRomCurve3,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Vector3,
} from "three"

import { mix, noise, seg, smooth } from "./journey"

const BREATH = 2.6
const TAU = Math.PI * 2

// Each strand starts somewhere on the same ring. The wings hinge at the
// shoulders, while a travelling wave runs down the spine to the tail.
const strand = (
  count: number,
  width: number,
  path: [number, number][],
  wing = 0
) =>
  new CatmullRomCurve3(path.map(([x, y]) => new Vector3(x, y, 0)))
    .getSpacedPoints(count)
    .map(({ x, y }) => ({ width, wing, x, y }))

const wing = (side: number) => [
  ...strand(
    55,
    0.11,
    [
      [0.09, 0.01],
      [-0.08, 0.41],
      [-0.37, 0.54],
      [-0.55, 0.5],
      [-0.43, 0.36],
      [-0.44, 0.24],
      [-0.29, 0.26],
      [-0.22, 0.13],
      [-0.1, 0.15],
      [0.03, 0.01],
    ],
    side
  ),
  ...strand(
    26,
    0.132,
    [
      [0.04, 0.02],
      [-0.13, 0.29],
      [-0.41, 0.44],
      [-0.32, 0.33],
      [-0.14, 0.23],
    ],
    side
  ),
]

const dragon = [
  ...strand(76, 0.147, [
    [-0.83, 0.09],
    [-0.75, -0.13],
    [-0.56, -0.17],
    [-0.35, -0.04],
    [-0.16, -0.02],
    [0.04, -0.07],
    [0.22, 0],
    [0.38, 0.22],
    [0.51, 0.25],
    [0.66, 0.17],
    [0.49, 0.15],
    [0.4, 0.22],
  ]),
  ...strand(18, 0.145, [
    [-0.21, -0.04],
    [0.02, -0.1],
    [0.21, -0.015],
  ]),
  ...strand(14, 0.081, [
    [0.43, 0.22],
    [0.32, 0.37],
    [0.51, 0.25],
  ]),
  ...strand(12, 0.082, [
    [-0.09, -0.04],
    [-0.18, -0.19],
    [-0.12, -0.22],
  ]),
  ...strand(12, 0.082, [
    [0.18, -0.02],
    [0.22, -0.15],
    [0.3, -0.13],
  ]),
  ...wing(-1),
  ...wing(1),
].map((point, i, all) => ({
  ...point,
  angle: (i * TAU) / all.length,
  scatter: noise(i, 2) - 0.5,
  size: 0.75 + noise(i, 1) * 0.55,
}))

const cloud = (map: Texture) => {
  const mesh = new InstancedMesh(
    new PlaneGeometry(),
    new MeshBasicMaterial({
      color: 0xeb_f6_ff,
      depthWrite: false,
      map,
      transparent: true,
    }),
    dragon.length
  )

  mesh.visible = false
  mesh.frustumCulled = false
  mesh.rotation.y = Math.PI / 10

  return mesh
}

const matrix = new Matrix4()

const draw = (mesh: ReturnType<typeof cloud>, age: number, magic: boolean) => {
  const change = magic ? smooth(seg(age, 0.24, 0.46)) : 0
  const flight = smooth(seg(age, 0.36, 1))
  const drift = smooth(seg(age, 0.69, 1))
  const radius = 0.064 + age * 0.39
  const beat = Math.sin(age * TAU * 3)

  mesh.position.set(
    0.62 * age + change * (0.25 + flight * 0.91),
    0.04 + age * 1.38 - change * 0.12,
    0
  )
  mesh.material.opacity =
    mix(0.13, 0.52, change) * smooth(seg(age, 0, 0.12)) * (1 - drift) ** 3

  for (const [i, p] of dragon.entries()) {
    const a = p.angle + age * 2
    const r = radius + 0.009 * Math.sin(4 * a + age * 6)
    const wind = p.scatter * (0.018 + drift * 0.6)
    const flap = p.wing * (0.75 + 0.38 * beat)
    const wave = 0.05 * Math.sin(age * 20 + p.x * 5)
    const span = p.y * Math.sin(flap)

    const size =
      mix(0.056 + age * 0.12, p.width, change) * p.size + drift * 0.14

    matrix.makeScale(size, size, size)
    matrix.setPosition(
      mix(r * Math.cos(a), p.x - span * 0.31, change) + wind,
      mix(r * 0.45 * Math.sin(a), p.y * Math.cos(flap) + wave, change) +
        wind * Math.cos(i),
      mix(-r * 0.82 * Math.sin(a), span, change)
    )
    mesh.setMatrixAt(i, matrix)
  }

  mesh.instanceMatrix.needsUpdate = true
}

export const createPipeSmoke = (bowl: Object3D, map: Texture) => {
  const clouds = [cloud(map), cloud(map)]
  let start: number | undefined

  bowl.add(...clouds)

  return (time: number, landed: number) => {
    start = landed < 0.98 ? undefined : (start ?? time)
    const breath = start === undefined ? -1 : (time - start) / BREATH

    for (const [i, mesh] of clouds.entries()) {
      const born = Math.floor(breath) - i

      mesh.visible = born >= 0

      if (mesh.visible) {
        draw(mesh, (breath - born) / 2, born % 4 === 1)
      }
    }
  }
}
