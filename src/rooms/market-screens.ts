import type { Object3D } from "three"

import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  ShaderMaterial,
  Vector3,
} from "three"

const WIDE = 0.61
const HIGH = 0.39

// In front of the pictures that are baked on the screens.
const FRONT = 0.05

const VERTEX =
  "varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"

// `red` and `green` are how far each colour has come from the left, and `shown` hides both.
const HEAD = `varying vec2 at;
uniform float green,pull,red,sheen,shown,time;
const vec3 RED=vec3(1.,.06,.1),GREEN=vec3(.1,.95,.42);
float hash(float n){return fract(sin(n*91.7)*43758.5);}
`

// One graph runs over the six screens. It falls, turns into a whirl, and climbs.
const GRAPH = `${HEAD}
float jag(float x){float k=x*11.,i=floor(k);return mix(hash(i),hash(i+1.),fract(k))-.5;}
float graph(float x,float up){return mix(.86-.7*x,.02+.95*x,up)+jag(x+up*3.)*.13;}
void main(){
  float up=step(at.x,green),on=max(up,step(at.x,red));
  vec3 tone=mix(RED,GREEN,up);
  float y=graph(at.x,up),slope=(graph(at.x+.004,up)-graph(at.x-.004,up))/.008*.44;
  float away=abs(at.y-y)*.9/sqrt(1.+slope*slope);
  float drawn=smoothstep(0.,.04,mix(red,green,up)-at.x);
  float line=smoothstep(.034,.02,away)*drawn,halo=exp(-away*14.)*drawn;
  float under=step(at.y,y)*drawn*(.16+.3*at.y);
  vec2 net=abs(fract(at*vec2(12.,6.))-.5);
  float grid=smoothstep(.46,.49,max(net.x,net.y));
  vec3 light=tone*(.13+.05*sin(time*5.)+grid*.12+under+halo*.4)+mix(tone,vec3(1.),.7)*line*1.2;
  vec2 far=(at-.5)*vec2(2.2,1.);
  float reach=length(far),arm=.5+.5*sin(atan(far.y,far.x)*3.+reach*22.+time*5.);
  vec3 whirl=mix(vec3(1.,.9,.7),RED,smoothstep(0.,.5,reach))*(.25+.75*arm)*smoothstep(1.15,.1,reach);
  light=mix(light,whirl+RED*.08,pull*(1.-up));
  float band=smoothstep(.16,0.,abs(at.x+at.y*.25-sheen*1.7+.2))*.4;
  float alpha=on*shown;
  gl_FragColor=vec4(mix(vec3(1.),light,alpha),max(alpha,band));
  #include <colorspace_fragment>
}`

// The band under the logo: an arrow and three bars for each share, that run to the left.
const TICKER = `${HEAD}
void main(){
  float up=step(at.x,green),on=max(up,step(at.x,red));
  float run=at.x*9.+time*.55,cell=floor(run),x=(fract(run)-.5)*.37,y=(at.y-.5)*.26;
  float rise=(mix(-y,y,up)+.045)/.09;
  float mark=step(abs(x+.1),.05*(1.-rise))*step(0.,rise);
  float bar=floor((x+.02)/.05),tall=.05+.06*hash(cell*3.+bar);
  mark+=step(0.,bar)*step(bar,2.)*step(fract((x+.02)/.05),.68)*step(-.045,y)*step(y,tall-.045);
  vec3 tone=mix(RED,GREEN,up);
  gl_FragColor=vec4(tone*(.1+min(mark,1.)*1.1),on*shown);
  #include <colorspace_fragment>
}`

const geometryOf = (spots: number[], places: number[], faces: number[]) => {
  const geometry = new BufferGeometry()

  geometry.setAttribute("position", new Float32BufferAttribute(spots, 3))
  geometry.setAttribute("uv", new Float32BufferAttribute(places, 2))
  geometry.setIndex(faces)

  return geometry
}

// The six screens in one piece, and a point of it knows its place in the whole wall.
const wallGeometry = () => {
  const spots: number[] = []
  const places: number[] = []
  const faces: number[] = []
  const up = new Vector3(0, 1, 0)
  const spot = new Vector3()

  for (let i = 0; i < 6; i += 1) {
    const column = i % 3
    const row = Math.floor(i / 3)
    const turn = ((1 - column) * 13 * Math.PI) / 180

    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ] as const) {
      spot
        .set((x - 0.5) * WIDE, (y - 0.5) * HIGH, FRONT)
        .applyAxisAngle(up, turn)
      spots.push(
        spot.x + (column - 1) * 0.72,
        spot.y + 1.23 + row * 0.5,
        spot.z - 0.2 + Math.abs(column - 1) * 0.07
      )
      places.push((column + x) / 3, (row + y) / 2)
    }

    faces.push(...[0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner))
  }

  return geometryOf(spots, places, faces)
}

const tickerGeometry = () =>
  geometryOf(
    [
      [-1.67, 0.02],
      [1.67, 0.02],
      [1.67, 0.28],
      [-1.67, 0.28],
    ].flatMap(([x = 0, y = 0]) => [x + 0.12, y, 0.072]),
    [0, 0, 1, 0, 1, 1, 0, 1],
    [0, 1, 2, 0, 2, 3]
  )

interface Market {
  // How far the red and then the green have come over the screens, from 0 to 1.
  green: number
  pull: number
  red: number
  // How far a light has slid over the screens, and it is gone at 1.
  sheen: number
  shown: number
  time: number
}

const light = (fragmentShader: string) =>
  new ShaderMaterial({
    fragmentShader,
    side: DoubleSide,
    transparent: true,
    uniforms: {
      green: { value: 0 },
      pull: { value: 0 },
      red: { value: 0 },
      sheen: { value: 1 },
      shown: { value: 0 },
      time: { value: 0 },
    },
    vertexShader: VERTEX,
  })

// What the screens and the band under the logo show in place of their baked pictures.
export const createScreens = (desk: Object3D, band: Object3D) => {
  const wall = new Mesh(wallGeometry(), light(GRAPH))
  const ticker = new Mesh(tickerGeometry(), light(TICKER))

  desk.add(wall)
  band.add(ticker)

  return {
    pose: (market: Market) => {
      for (const { material } of [wall, ticker]) {
        for (const [name, value] of Object.entries(market)) {
          const uniform: { value: unknown } | undefined =
            material.uniforms[name]

          if (uniform) {
            uniform.value = value
          }
        }
      }
    },
    wall,
  }
}
