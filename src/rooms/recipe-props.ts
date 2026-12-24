import type { Object3D, Texture, Vector3 } from "three"

import {
  Color,
  IcosahedronGeometry,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
} from "three"

import { noise } from "./journey"

// Small clouds that rise from a place: flour first, steam later.
export const createPuffs = (parent: Object3D, count: number, seed: number) => {
  const puffs = Array.from(
    { length: count },
    () =>
      new Mesh(
        new IcosahedronGeometry(0.1, 2),
        new MeshLambertMaterial({ transparent: true })
      )
  )

  for (const puff of puffs) {
    // After the walls, or a cloud near the corner hides them.
    puff.renderOrder = 1
    parent.add(puff)
  }

  return (
    at: number,
    {
      from,
      share,
      size,
      spread,
    }: { from: Vector3; share: number; size: number; spread: number }
  ) => {
    for (const [i, puff] of puffs.entries()) {
      const rise = (at / 1700 + i / count) % 1
      const side = (noise(i, seed) - 0.5) * 2 * spread

      puff.visible = share > 0.01
      // Along the diagonal that faces the camera.
      puff.position.set(
        from.x + side * 0.7 + Math.sin(rise * 5 + i) * 0.05,
        from.y + rise * 0.65,
        from.z - side * 0.7
      )
      puff.scale.setScalar(size * (0.4 + rise * 1.1))
      puff.material.opacity = Math.sin(rise * Math.PI) * 0.7 * share
    }
  }
}

export const createDough = (parent: Object3D) => {
  const dough = new Mesh(
    new SphereGeometry(1, 40, 28),
    new MeshLambertMaterial({ color: 0xff_ee_cc })
  )

  dough.castShadow = true
  parent.add(dough)

  return dough
}

const VERTEX =
  "varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"

// The screen of the laptop as the window of an oven: a dough that rises and browns on its rack.
const OVEN = `varying vec2 at;
uniform float baked,shown,time;
void main(){
  vec2 p=(at-vec2(.5,.3))*vec2(1.6,1.);
  float glow=1.-length(p*vec2(.7,1.1));
  vec3 light=mix(vec3(.28,.03,.02),vec3(1.,.42,.08),clamp(glow,0.,1.)*(.85+.15*sin(time*3.)));
  float rack=step(abs(at.y-.27),.014)+step(abs(at.y-.12),.01);
  light=mix(light,vec3(.12,.03,.05),min(rack,1.)*.8);
  float wide=mix(.24,.44,baked),high=mix(.1,.4,baked);
  vec2 q=vec2(p.x/wide,(at.y-.28)/high);
  float loaf=step(0.,q.y)*(1.-smoothstep(.97,1.03,length(q)));
  vec3 crust=mix(vec3(1.,.9,.68),vec3(.86,.47,.14),baked*(.45+.55*q.y));
  light=mix(light,crust*(1.05-.25*length(q)),loaf);
  float bar=step(abs(at.y-.93),.025)*step(.06,at.x)*step(at.x,.94);
  light=mix(light,mix(vec3(.35,.08,.06),vec3(1.,.95,.8),step(at.x,.06+.88*baked)),bar);
  gl_FragColor=vec4(light,shown);
  #include <colorspace_fragment>
}`

const LEANS = (-14 * Math.PI) / 180

// In front of the screen of models/kit.py, laptop().
export const createOven = (laptop: Object3D, map: Texture) => {
  const uniforms = {
    baked: { value: 0 },
    shown: { value: 0 },
    time: { value: 0 },
  }

  const glass = new Mesh(
    new PlaneGeometry(0.5, 0.312),
    new ShaderMaterial({
      fragmentShader: OVEN,
      transparent: true,
      uniforms,
      vertexShader: VERTEX,
    })
  )

  const glow = new Sprite(
    new SpriteMaterial({
      color: new Color(0xff_8a_2c),
      depthWrite: false,
      map,
      transparent: true,
    })
  )

  glass.position.set(0, 0.208, -0.207)
  glass.rotation.x = LEANS
  glow.position.set(0, 0.2, 0.05)
  glow.scale.set(1.5, 1.2, 1)
  glow.renderOrder = 1
  laptop.add(glass, glow)

  return (at: number, shown: number, baked: number) => {
    uniforms.baked.value = baked
    uniforms.shown.value = shown
    uniforms.time.value = at / 1000
    glass.visible = shown > 0.01
    glow.visible = glass.visible
    glow.material.opacity = shown * (0.5 + 0.08 * Math.sin(at / 300))
  }
}
