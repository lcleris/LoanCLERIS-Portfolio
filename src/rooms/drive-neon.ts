import type { Vector3 } from "three"

import {
  Color,
  CustomBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Float32BufferAttribute,
  MaxEquation,
  Mesh,
  OneFactor,
  ShaderMaterial,
  SRGBColorSpace,
} from "three"

export interface Line {
  from: number
  glow?: number
  points: readonly Vector3[]
  thick: number
  to: number
  tone: number
}

// The window the night is seen through, in points of the drawing.
export const PANE = { half: { x: 1010, y: 730 }, round: 190, x: 950, y: 410 }

// How far a point is from the edge of the window: less than zero inside.
export const PANE_EDGE = `
float paneEdge(vec2 p){
  vec2 q=abs(p-vec2(${PANE.x}.,${PANE.y}.))-vec2(${PANE.half.x}.,${PANE.half.y}.)+${PANE.round}.;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-${PANE.round}.;
}`

// Each piece of tube is a rectangle around a straight line, wide enough for its light. Pieces are
// joined with MAX, never added, so a bend or a crossing is not brighter than the rest.
const VERTEX = `
attribute vec3 a,b,tone;attribute vec4 shape;attribute vec2 span;
uniform float deep,drawn,tail,run;
varying vec2 at,seen;varying vec4 tube;varying vec3 light;
void main(){
  float t=clamp((drawn-span.x)/(span.y-span.x),0.,1.);
  float head=(1.-pow(1.-t,2.2))*(1.+tail);
  float back=tail>0.?head-tail:0.;
  float size=max(shape.y-shape.x,.0001);
  vec3 from=mix(a,b,clamp((back-shape.x)/size,0.,1.));
  vec3 to=mix(a,b,clamp((head-shape.x)/size,0.,1.));
  vec2 way=to.xy-from.xy;
  float far=length(way);
  way=far>.0001?way/far:vec2(1.,0.);
  float glow=shape.w;
  at=vec2(position.x<0.?-glow:far+glow,position.y*glow);
  vec2 place=from.xy+way*at.x+vec2(-way.y,way.x)*at.y;
  float fresh=t<1.?1.-smoothstep(0.,.3,head-shape.y):0.;
  seen=place;
  float swept=mod(place.x/1500.-run,1.)-.5;
  float lamp=exp(-swept*swept*60.);
  tube=vec4(far,shape.z,glow,fresh);
  light=tone*(1.+lamp*.35);
  vec3 spot=vec3(place,position.x<0.?from.z:to.z);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(spot,1.);
  vec4 behind=projectionMatrix*modelViewMatrix*vec4(spot-vec3(0.,0.,deep),1.);
  gl_Position.z=behind.z/behind.w*gl_Position.w;
  if(drawn<=span.x||head<=shape.x||back>=shape.y)gl_Position=vec4(2.,2.,2.,1.);
}`

const FRAGMENT = `${PANE_EDGE}
uniform float power,inside;
varying vec2 at,seen;varying vec4 tube;varying vec3 light;
void main(){
  float off=length(vec2(at.x-clamp(at.x,0.,tube.x),at.y));
  float pixel=fwidth(at.y);
  float wide=max(tube.y,pixel*.8)*(1.+tube.w*.5);
  float body=1.-smoothstep(wide-pixel*.5,wide+pixel*.5,off);
  float core=1.-smoothstep(0.,wide*.8,off);
  float air=max(0.,1.-off/tube.z);
  float halo=air*air*air*.42+exp(-off/(wide*2.2))*.4*air;
  halo*=1.+tube.w*.8;
  vec3 color=light*max(body*.95,halo)+vec3(core*.44+tube.w*body*.3);
  gl_FragColor=vec4(min(color,1.),min(1.,max(body,halo)))*power;
  if(inside>0.)gl_FragColor*=1.-smoothstep(-2.,0.,paneEdge(seen));
}`

interface Setting {
  deep?: number
  // Shown only inside the window.
  inside?: boolean
  order: number
  tail?: number
}

export const createNeon = (
  lines: readonly Line[],
  { deep = 0, inside = false, order, tail = 0 }: Setting
) => {
  const count = lines.reduce((sum, { points }) => sum + points.length - 1, 0)
  const geometry = new InstancedBufferGeometry()

  const add = (name: string, size: number) => {
    const attribute = new InstancedBufferAttribute(
      new Float32Array(count * size),
      size
    )

    geometry.setAttribute(name, attribute)

    return attribute
  }

  const starts = add("a", 3)
  const ends = add("b", 3)
  const tones = add("tone", 3)
  const sizes = add("shape", 4)
  const spans = add("span", 2)
  const tint = new Color()
  let next = 0

  geometry.setAttribute(
    "position",
    new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  geometry.instanceCount = count

  // Moves a line: it keeps its number of points.
  const lay = (first: number, points: readonly Vector3[]) => {
    for (const [i, end] of points.entries()) {
      const start = points[i - 1]

      if (start) {
        starts.setXYZ(first + i - 1, start.x, start.y, start.z)
        ends.setXYZ(first + i - 1, end.x, end.y, end.z)
      }
    }

    starts.needsUpdate = true
    ends.needsUpdate = true
  }

  const firsts = lines.map(({ from, glow, points, thick, to, tone }) => {
    const first = next

    const steps = points.map((point, i) =>
      point.distanceTo(points[i - 1] ?? point)
    )

    const whole = Math.max(
      steps.reduce((sum, step) => sum + step, 0),
      0.001
    )

    let gone = 0

    tint.set(tone).getRGB(tint, SRGBColorSpace)

    for (const step of steps.slice(1)) {
      tones.setXYZ(next, tint.r, tint.g, tint.b)
      sizes.setXYZW(
        next,
        gone / whole,
        (gone + step) / whole,
        thick,
        glow ?? 16 + thick * 9
      )
      spans.setXY(next, from, to)
      gone += step
      next += 1
    }

    lay(first, points)

    return first
  })

  const drawn = { value: 1 }
  const power = { value: 1 }
  const run = { value: 0 }

  const mesh = new Mesh(
    geometry,
    new ShaderMaterial({
      blendDst: OneFactor,
      blendEquation: MaxEquation,
      blending: CustomBlending,
      blendSrc: OneFactor,
      depthWrite: false,
      fragmentShader: FRAGMENT,
      side: DoubleSide,
      transparent: true,
      uniforms: {
        deep: { value: deep },
        drawn,
        inside: { value: Number(inside) },
        power,
        run,
        tail: { value: tail },
      },
      vertexShader: VERTEX,
    })
  )

  mesh.frustumCulled = false
  mesh.renderOrder = order

  return {
    drawn,
    lay: (line: number, points: readonly Vector3[]) => {
      lay(firsts[line] ?? 0, points)
    },
    mesh,
    power,
    run,
  }
}
