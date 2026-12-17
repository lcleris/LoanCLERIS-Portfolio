/* The hero showpiece: a low-poly sushi board and the engraved chopsticks. Each piece is a section link.
   WebGL cannot read CSS custom properties, so material colours are literals in this file only
   (DESIGN.md, "Warnings agents need"). The blossom pink is passed in from the tokens.
   createBoard returns null when WebGL or three.js is missing; the menu buttons then work alone. */
window.createBoard = function (view, { reduce, sakura, onHot, onPick }) {
  const T = window.THREE;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true }); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  scene.add(world, new T.HemisphereLight(0xffffff, 0x6a5560, .55));
  const sun = new T.DirectionalLight(0xfff2e6, .62); sun.position.set(3.5, 7, 4.5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.camera.updateProjectionMatrix();
  const rim = new T.DirectionalLight(new T.Color(sakura), .3); rim.position.set(-4, 3, -5);
  scene.add(sun, rim);

  const mat = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: .85 }, o));
  const add = (parent, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const ball = new T.SphereGeometry(1, 9, 6);
  const blob = (parent, m, sx, sy, sz, x, y, z) => add(parent, ball, m, x, y, z).scale.set(sx, sy, sz);
  const floor = add(world, new T.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .22 }), 0, 0, 0); floor.castShadow = false;

  // board, garnish, chopstick rest
  add(world, new T.BoxGeometry(4.7, .2, 2.3), mat('#A8734A'), 0, .34, -.35);
  for (const x of [-1.7, 1.7]) add(world, new T.BoxGeometry(.3, .24, 2.3), mat('#855838'), x, .12, -.35);
  blob(world, mat('#8DBF5A'), .16, .12, .16, 2.02, .5, .3);
  blob(world, mat(sakura), .2, .08, .22, 1.98, .49, -.35);
  add(world, new T.BoxGeometry(.24, .13, .95), mat(sakura, { roughness: .4 }), -1.55, .065, 1.5);

  // four pieces, left to right in section order
  const rice = mat('#F7F2E8'), nori = mat('#1B2620'), hits = [];
  const pieces = [0, 1, 2, 3].map(i => {
    const g = new T.Group(); g.position.set(-1.85 + i * 1.05, .44, -.35); world.add(g);
    if (i < 3) blob(g, rice, .3, .2, .5, 0, .14, 0);
    if (i === 0) blob(g, mat('#C8323C'), .32, .09, .6, 0, .33, 0);
    if (i === 1) { blob(g, mat('#FF8A5B'), .32, .09, .6, 0, .33, 0); for (const z of [-.28, -.03, .22]) add(g, new T.BoxGeometry(.36, .02, .035), mat('#FFD9C2'), 0, .405, z).rotation.y = .5; }
    if (i === 2) { add(g, new T.BoxGeometry(.5, .17, .9), mat('#F4C542'), 0, .4, 0); add(g, new T.BoxGeometry(.64, .5, .2), nori, 0, .25, 0); }
    if (i === 3) for (const z of [-.3, .3]) { add(g, new T.CylinderGeometry(.27, .27, .4, 10), nori, 0, .2, z); add(g, new T.CylinderGeometry(.22, .22, .41, 10), rice, 0, .2, z); add(g, new T.CylinderGeometry(.09, .09, .42, 8), mat('#7FB069'), 0, .2, z); }
    const hit = add(g, new T.BoxGeometry(.9, .75, 1.25), rice, 0, .32, 0); hit.visible = false; hit.userData.i = i; hits.push(hit);
    return g;
  });
  const home = pieces.map(p => p.position.clone());

  // chopsticks: square, tapered, name burnt into the thick end. Origin of the pair is between the tips.
  const Ls = 4.3, rEnd = .18, rTip = .055, flat = Math.SQRT1_2;
  const stickGeo = new T.CylinderGeometry(rEnd, rTip, Ls, 4).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2).translate(-Ls / 2, 0, 0);
  const stickMat = mat('#DDBB8E', { roughness: .7 });
  const sticks = new T.Group(); world.add(sticks);
  const arms = ['ロアン', 'クレリス'].map((txt, k) => {
    const arm = new T.Group(); arm.position.set(Ls, 0, k ? .2 : -.2); sticks.add(arm);
    add(arm, stickGeo, stickMat, 0, 0, 0);
    const c = document.createElement('canvas'); c.width = txt.length * 144; c.height = 96;
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    const w = txt.length * .3, mid = .3 + w / 2;
    const label = new T.Mesh(new T.PlaneGeometry(w, .2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    label.position.set(-mid, (rEnd - (rEnd - rTip) * mid / Ls) * flat + .004, 0);
    label.rotation.z = Math.atan((rEnd - rTip) * flat / Ls);
    arm.add(label);
    return { arm, c, tex, txt };
  });
  const engrave = () => arms.forEach(({ c, tex, txt }) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    g.font = '84px "Yusei Magic","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2E1B10';
    [...txt].forEach((ch, i) => g.fillText(ch, 72 + i * 144, 52));
    tex.needsUpdate = true;
  });
  engrave(); document.fonts?.load('84px "Yusei Magic"', 'ロアンクレリス').then(engrave, () => {});

  const restP = new T.Vector3(-2.15, .2, 1.5), restQ = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -.025));
  // grip: the pair comes down from the upper right, towards the viewer
  const gx = new T.Vector3(.38, .62, .68).normalize(), gz = new T.Vector3(-gx.z, 0, gx.x).normalize();
  const gripQ = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(gx, gz.clone().cross(gx), gz));
  const lift = new T.Vector3(0, .6, .3);

  let yaw = reduce ? 0 : -1.2, vyaw = 0, zoom = reduce ? 1 : 1.22, fit = 1, open = 0, hot = -1, held = -1, drag = null, idle = -1e9, seen = true, raf = 0;
  const frame = now => {
    raf = seen ? requestAnimationFrame(frame) : 0;
    if (!drag && held < 0) {
      yaw += vyaw; vyaw *= .93;
      // ponytail: per-frame smoothing, so the drift home is a little quicker on 120Hz screens
      if (now - idle > 1800) { const to = reduce ? 0 : Math.sin(now / 2500) * .26, d = to - yaw; yaw += Math.atan2(Math.sin(d), Math.cos(d)) * .03; }
    }
    zoom += (1 - zoom) * .05;
    world.rotation.y = yaw;
    arms[0].arm.rotation.y = -open; arms[1].arm.rotation.y = open;
    pieces.forEach((p, i) => { if (i !== held) p.position.y += (home[i].y + (i === hot ? .12 : 0) - p.position.y) * .2; });
    const r = 8.6 * zoom * fit; cam.position.set(0, r * .6, r * .8); cam.lookAt(0, .35, .15);
    renderer.render(scene, cam);
  };
  const size = () => {
    const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; fit = Math.max(1, 1.25 / cam.aspect); cam.updateProjectionMatrix();
  };
  const reset = () => { held = -1; open = 0; sticks.position.copy(restP); sticks.quaternion.copy(restQ); pieces.forEach((p, i) => p.position.copy(home[i])); };
  const tween = (ms, ease, fn) => new Promise(res => {
    const t0 = performance.now(), f = now => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); fn(ease(t)); t < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const inOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out = t => 1 - Math.pow(1 - t, 4);
  // reach, pinch, then lift without waiting: the sweep covers the lift
  async function pick(i) {
    const p = pieces[i], from = sticks.position.clone(), fq = sticks.quaternion.clone(), to = home[i].clone().setY(home[i].y + .2);
    const y0 = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    held = i; vyaw = 0; p.position.copy(home[i]);
    await tween(380, inOut, t => {
      sticks.position.lerpVectors(from, to, t).y += Math.sin(t * Math.PI) * .9;
      sticks.quaternion.copy(fq).slerp(gripQ, t); open = .05 * t; yaw = y0 * (1 - t);
    });
    await tween(110, out, t => { open = .05 - .026 * t; });
    tween(520, out, t => { if (held !== i) return; sticks.position.copy(to).addScaledVector(lift, t); p.position.copy(home[i]).addScaledVector(lift, t); });
  }
  const at = i => {
    const r = view.getBoundingClientRect(), v = pieces[i].getWorldPosition(new T.Vector3()).project(cam);
    return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  };
  const setHot = i => { hot = i; view.style.cursor = i >= 0 ? 'pointer' : ''; onHot(i); };

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const hitAt = e => {
    const r = view.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects(hits)[0];
    return h ? h.object.userData.i : -1;
  };
  view.addEventListener('pointerdown', e => {
    if (held >= 0 || drag || e.button > 0) return;
    drag = { id: e.pointerId, x: e.clientX, x0: e.clientX, t: performance.now() }; vyaw = 0;   // catches the spin mid-flight
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', e => {
    if (!drag) { if (e.pointerType === 'mouse' && held < 0) setHot(hitAt(e)); return; }
    if (e.pointerId !== drag.id) return;
    const d = (e.clientX - drag.x) * .008;
    if (Math.abs(e.clientX - drag.x0) > 6) view.dataset.drag = '';
    yaw += d; vyaw = .6 * vyaw + .4 * d; drag.x = e.clientX; drag.t = idle = performance.now();
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = e.type === 'pointerup' && Math.abs(e.clientX - drag.x0) <= 6;
    if (performance.now() - drag.t > 80) vyaw = 0;
    drag = null; delete view.dataset.drag; idle = performance.now();
    if (tap) { const i = hitAt(e); if (i >= 0) onPick(i); }
  };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('pointerleave', () => { if (!drag) setHot(-1); });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); }).observe(view);
  addEventListener('resize', size);
  size(); reset(); raf = requestAnimationFrame(frame);
  return { pick, reset, at, setHot };
};
