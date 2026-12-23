import type { Line } from "./drive-neon"

import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three"

import { createNeon, PANE, PANE_EDGE } from "./drive-neon"
import { mix, noise } from "./journey"

// The camera that took the picture, found from its two wheels, 2.86 m apart: how far the car is
// turned, how long the lens is, how high it stands and where the front wheel touches the road.
// With it, a point of the road in metres has its place in the drawing. `u` goes from the front
// wheel to the tail, `v` from the car to us, and `y` up.
const TURN = (28 * Math.PI) / 180
const LENS = 6700
const EYE = 0.77
const WHEEL = { x: 0.232, z: 10.04 }
const MIDDLE = 930
const HORIZON = 335

const ACROSS = Math.sin(TURN)
const ALONG = Math.cos(TURN)

export const onRoad = (
  u: number,
  v: number,
  y: number,
  out = new Vector3()
) => {
  const far = WHEEL.z + u * ALONG - v * ACROSS

  return out.set(
    MIDDLE + (LENS * (WHEEL.x + u * ACROSS + v * ALONG)) / far,
    HORIZON + (LENS * (EYE - y)) / far,
    0
  )
}

const POSTS = 6
const GAP = 11
const POST_V = -9
const POST_HEIGHT = 3.7

const STREAKS = 16
const STREAK_TONES = [0xf2_56_8c, 0x4f_c4_ff, 0x9b_84_f0, 0xff_c2_3c]
const LAMP = 0xff_d2_8a

const VERTEX = `
uniform float deep;varying vec2 at;
void main(){
  at=position.xy;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  vec4 behind=projectionMatrix*modelViewMatrix*vec4(position-vec3(0.,0.,deep),1.);
  gl_Position.z=behind.z/behind.w*gl_Position.w;
}`

const FRAGMENT = `${PANE_EDGE}
uniform float bend,beams,car,run,shown;varying vec2 at;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float spot(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float line(float v,float mid,float wide){float px=fwidth(v);return (1.-smoothstep(wide,wide+px*1.5,abs(v-mid)))*min(1.,wide*2./px);}
float dashes(float u){float at=abs(fract((u-run)/3.2)-.5)*3.2;return 1.-smoothstep(.8,.8+fwidth(u)*1.5,at);}
vec3 sky(){
  float up=clamp((${HORIZON}.-at.y)/900.,0.,1.);
  vec3 c=mix(vec3(.30,.13,.42),vec3(.075,.08,.24),smoothstep(0.,.45,up));
  c=mix(c,vec3(.035,.04,.13),smoothstep(.35,1.,up));
  vec2 cell=floor(at/46.);
  vec2 star=(cell+.2+.6*vec2(spot(cell),spot(cell+7.)))*46.;
  float shine=step(.72,spot(cell+3.))*smoothstep(.12,.4,up);
  c+=vec3(.7,.8,1.)*shine*(1.-smoothstep(.8,2.6,length(at-star)));
  float n=floor(at.x/54.);
  float tall=22.+pow(hash(n),2.)*105.;
  float high=${HORIZON}.-at.y;
  if(high<tall){
    vec2 w=vec2(fract(at.x/54.)*5.,high/11.);
    float lit=step(.62,spot(floor(w)+n*13.))*step(.25,fract(w.x))*step(.35,fract(w.y))*step(high,tall-8.);
    c=mix(c,vec3(.085,.06,.2),.92)+vec3(1.,.72,.42)*lit*.38;
  }
  return c;
}
vec3 road(){
  float far=${LENS}.*${EYE}/max(at.y-${HORIZON}.,1.);
  vec2 p=vec2((at.x-${MIDDLE}.)*far/${LENS}.-${WHEEL.x},far-${WHEEL.z});
  float u=p.x*${ACROSS}+p.y*${ALONG};
  float v=p.x*${ALONG}-p.y*${ACROSS}-bend*u*u;
  float dash=dashes(u);
  float fog=exp(-max(0.,far-9.)*.022);
  vec3 c=mix(vec3(.17,.09,.29),vec3(.05,.055,.14),fog);
  c+=vec3(.8,.9,1.)*dash*line(v,1.5,.05)*.85*fog;
  c+=vec3(.8,.9,1.)*dash*line(v,-3.1,.07)*.7*fog;
  c+=vec3(.95,.34,.55)*line(v,-6.6,.06)*.8*fog;
  float pool=mod(u-run+${GAP / 2},${GAP}.)-${GAP / 2};
  c+=vec3(1.,.72,.42)*exp(-pow(pool/2.6,2.)-pow((v+7.)/3.2,2.))*.34;
  vec2 box=vec2(max(abs(u-1.45)-2.2,0.),max(abs(v+.85)-.8,0.));
  float off=length(box);
  c*=1.-.75*car*exp(-off*3.2);
  c+=vec3(.16,.48,.85)*car*exp(-off*1.5)*(1.-exp(-off*5.))*.75;
  float ahead=-(u+.75);
  float throwing=smoothstep(0.,.5,ahead)*exp(-ahead*.16);
  float wide=.42+ahead*.2;
  float cone=exp(-pow((v+.15)/wide,2.))+exp(-pow((v+1.6)/wide,2.));
  c+=vec3(1.,.8,.5)*min(cone,1.2)*throwing*beams*.8;
  return c;
}
void main(){
  float edge=paneEdge(at);
  float a=(1.-smoothstep(-fwidth(edge),0.,edge))*shown;
  if(a<=.002)discard;
  vec3 c=at.y<${HORIZON}.?sky():road();
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  gl_FragColor=vec4(c*a+grain/200.,a);
}`

const spare = () => [new Vector3(), new Vector3(1, 0, 0)]

export const createRoad = () => {
  const uniforms = {
    beams: { value: 0 },
    bend: { value: 0 },
    car: { value: 0 },
    deep: { value: 1000 },
    run: { value: 0 },
    shown: { value: 0 },
  }

  const night = new Mesh(
    new PlaneGeometry(PANE.half.x * 2, PANE.half.y * 2),
    new ShaderMaterial({
      depthWrite: false,
      fragmentShader: FRAGMENT,
      premultipliedAlpha: true,
      side: DoubleSide,
      transparent: true,
      uniforms,
      vertexShader: VERTEX,
    })
  )

  night.geometry.translate(PANE.x, PANE.y, 0)
  night.frustumCulled = false
  night.renderOrder = 1

  const whole = { from: -1, to: 0 }

  const lines: Line[] = [
    ...Array.from({ length: POSTS }, () => [
      { ...whole, glow: 26, points: spare(), thick: 2.4, tone: 0x7a_63_e0 },
      { ...whole, glow: 26, points: spare(), thick: 2.4, tone: 0x7a_63_e0 },
      { ...whole, glow: 120, points: spare(), thick: 6, tone: LAMP },
    ]).flat(),
    ...Array.from({ length: STREAKS }, (_, i) => ({
      ...whole,
      glow: 22,
      points: spare(),
      thick: 1.6,
      tone: STREAK_TONES[i % STREAK_TONES.length] ?? LAMP,
    })),
  ]

  const lights = createNeon(lines, { deep: 900, inside: true, order: 2 })
  const from = new Vector3()
  const to = new Vector3()

  const layPosts = (run: number, bend: number) => {
    for (let i = 0; i < POSTS; i += 1) {
      const u = ((i * GAP + run) % (POSTS * GAP)) - 4
      const v = POST_V + bend * u * u
      const top = onRoad(u, v, POST_HEIGHT)

      lights.lay(i * 3, [onRoad(u, v, 0, from), top])
      lights.lay(i * 3 + 1, [top, onRoad(u, v + 1.5, POST_HEIGHT + 0.15, to)])
      lights.lay(i * 3 + 2, [
        onRoad(u, v + 1.1, POST_HEIGHT + 0.08, from),
        onRoad(u, v + 1.7, POST_HEIGHT + 0.12, to),
      ])
    }
  }

  const layStreaks = (run: number, bend: number) => {
    for (let i = 0; i < STREAKS; i += 1) {
      const long = 60
      const u = ((run * 1.7 + noise(i, 4) * long) % long) - 6
      const v = mix(-26, -11, noise(i, 5)) + bend * u * u
      const y = mix(0.1, 5, noise(i, 6) ** 2)

      lights.lay(POSTS * 3 + i, [
        onRoad(u, v, y, from),
        onRoad(u + mix(1.5, 4, noise(i, 7)), v, y, to),
      ])
    }
  }

  return {
    meshes: [night, lights.mesh],
    pose: ({
      beams,
      bend,
      car,
      run,
      shown,
    }: Record<"beams" | "bend" | "car" | "run" | "shown", number>) => {
      uniforms.beams.value = beams
      uniforms.bend.value = bend
      uniforms.car.value = car
      uniforms.run.value = run % (GAP * 5)
      uniforms.shown.value = shown
      lights.power.value = shown
      layPosts(run, bend)
      layStreaks(run, bend)
    },
  }
}
