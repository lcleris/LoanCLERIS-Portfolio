import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three"

export const GLOW_DISTANCE = 60

const VERTEX =
  "varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"

// Worked out for each pixel: a stretched picture of the fade shows its own pixels. Half a step
// of noise, too small to see, breaks the bands an 8-bit colour makes in a fade this wide.
const FRAGMENT =
  "varying vec2 at;uniform vec3 color;uniform float opacity;void main(){float a=(1.-smoothstep(0.,1.,length(at-.5)*2.))*opacity;if(a<=0.)discard;gl_FragColor=vec4(color,a);\n#include <colorspace_fragment>\ngl_FragColor.rgb*=a;gl_FragColor+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}"

const createSpot = (size: number, tint: number) => {
  const color = new Color(tint)
  const opacity = { value: 0 }

  const mesh = new Mesh(
    new PlaneGeometry(size, size),
    new ShaderMaterial({
      depthWrite: false,
      fragmentShader: FRAGMENT,
      premultipliedAlpha: true,
      transparent: true,
      uniforms: { color: { value: color }, opacity },
      vertexShader: VERTEX,
    })
  )

  return { color, mesh, opacity }
}

export const createSet = (canvas: HTMLCanvasElement) => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas })
  const scene = new Scene()
  const camera = new PerspectiveCamera(20, 1, 1, 80)
  const world = new Group()
  const sun = new DirectionalLight(0xff_f0_e0, 1.95)
  const glow = createSpot(1, 0xff_ff_ff)
  const under = createSpot(9, 0x14_08_2a)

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
  under.mesh.rotation.x = -Math.PI / 2
  under.mesh.position.y = -0.75
  under.mesh.renderOrder = -1
  glow.mesh.position.z = -GLOW_DISTANCE
  glow.mesh.renderOrder = -2
  camera.add(glow.mesh)
  scene.add(
    new HemisphereLight(0xe6_dc_ff, 0xff_c9_d8, 2.32),
    world,
    under.mesh,
    camera
  )

  return { camera, glow, renderer, scene, under, world }
}
