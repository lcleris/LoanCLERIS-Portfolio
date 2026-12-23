import type { Vector3 } from "three"

import {
  CanvasTexture,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
} from "three"

import {
  FAR_TYRE,
  FRONT_ARCH,
  FRONT_TYRE,
  HEADLIGHTS,
  INTAKES,
  KIDNEYS,
  pointsOf,
  REAR_ARCH,
  REAR_INNER_TYRE,
  REAR_TYRE,
  SIDE_GLASS,
  SILHOUETTE,
  WINDSCREEN,
} from "./drive-car"

const PAPER = { height: 900, width: 1920 }

const PAINT_VERTEX = `
uniform float deep;varying vec2 at;
void main(){
  at=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  vec4 behind=projectionMatrix*modelViewMatrix*vec4(position-vec3(0.,0.,deep),1.);
  gl_Position.z=behind.z/behind.w*gl_Position.w;
}`

const PAINT_UNIFORMS = `uniform sampler2D areas;uniform float shown;varying vec2 at;`

// Red is the body, green the glass, and blue what is black: tyres, grille and lamps.
export const PAINT_FRAGMENT = `${PAINT_UNIFORMS}
void main(){
  vec3 area=texture2D(areas,at/vec2(${PAPER.width}.,${PAPER.height}.)).rgb;
  vec3 blue=mix(vec3(.12,.18,.34),vec3(.025,.035,.09),smoothstep(40.,600.,at.y));
  vec4 c=vec4(vec3(.1,.25,.5)*.1,.1)*area.g;
  c=mix(c,vec4(blue,1.)*.97,area.r);
  c=mix(c,vec4(.008,.01,.03,1.),area.b);
  gl_FragColor=c*shown;
}`

export const CABIN_FRAGMENT = `${PAINT_UNIFORMS}
void main(){
  float glass=texture2D(areas,at/vec2(${PAPER.width}.,${PAPER.height}.)).g;
  vec3 c=mix(vec3(.12,.2,.46),vec3(.4,.46,.86),smoothstep(70.,270.,at.y));
  gl_FragColor=vec4(c,1.)*glass*shown;
}`

// The lines of the outline follow each other around the car once the second half is reversed.
const outline = () => {
  const [roof = "", tail = "", ...rest] = SILHOUETTE

  return [
    ...pointsOf(roof),
    ...pointsOf(tail),
    ...rest.flatMap((d) => pointsOf(d).toReversed()),
  ]
}

export const paintAreas = () => {
  const canvas = document.createElement("canvas")
  const pen = canvas.getContext("2d")

  const fill = (points: readonly Vector3[], colour: string) => {
    if (pen) {
      pen.beginPath()

      for (const { x, y } of points) {
        pen.lineTo(x, y)
      }

      pen.fillStyle = colour
      pen.fill()
    }
  }

  Object.assign(canvas, PAPER)

  if (pen) {
    pen.fillStyle = "black"
    pen.fillRect(0, 0, PAPER.width, PAPER.height)
  }

  fill(outline(), "red")

  for (const glass of [WINDSCREEN, SIDE_GLASS]) {
    fill(pointsOf(glass), "lime")
  }

  for (const black of [
    ...KIDNEYS,
    ...HEADLIGHTS,
    ...INTAKES,
    FRONT_ARCH,
    REAR_ARCH,
    FRONT_TYRE,
    REAR_TYRE,
    REAR_INNER_TYRE,
    FAR_TYRE,
  ]) {
    fill(pointsOf(black), "blue")
  }

  const texture = new CanvasTexture(canvas)

  texture.flipY = false
  texture.anisotropy = 8

  return texture
}

export const paint = (
  areas: CanvasTexture,
  {
    deep,
    fragmentShader,
    order,
  }: {
    deep: number
    fragmentShader: string
    order: number
  }
) => {
  const shown = { value: 0 }

  const mesh = new Mesh(
    new PlaneGeometry(PAPER.width, PAPER.height),
    new ShaderMaterial({
      depthWrite: false,
      fragmentShader,
      premultipliedAlpha: true,
      side: DoubleSide,
      transparent: true,
      uniforms: { areas: { value: areas }, deep: { value: deep }, shown },
      vertexShader: PAINT_VERTEX,
    })
  )

  mesh.geometry.translate(PAPER.width / 2, PAPER.height / 2, 0)
  mesh.renderOrder = order
  mesh.frustumCulled = false

  return { mesh, shown }
}
