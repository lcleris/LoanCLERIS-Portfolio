/* The Desk scene: one three.js scene behind the whole page. Each object on the desk is a section,
   and the camera has one spot per section. The desk, monitor, keyboard, mouse and lamp come from
   models/desk.glb in the product look; everything else is still a stand-in built from shapes.
   The real desk and the real Loan come later as GLB models generated from photos.
   WebGL cannot read CSS custom properties, so material colours are literals in this file only
   (DESIGN.md, "Warnings agents need"). Colours shared with the page come in through tokens().
   createDesk returns null when WebGL or three.js is missing; the page then works as text alone. */
window.createDesk = function (view, { reduce, tokens, progress, frame, onHot, onPick, onTick }) {
  const T = window.THREE;
  if (!T) return null;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: view, antialias: true, alpha: true }); }
  catch { return null; }
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), world = new T.Group(), cam = new T.PerspectiveCamera(30, 1, .1, 90);
  scene.add(world);
  let tk = tokens();

  /* ── Light: a lamp-lit night in the dark theme, daylight in the light theme ── */
  const LIGHT = { dark: { hemi: .42, sun: .34, rim: .5, lamp: 1.15, glow: .8, env: .55 }, light: { hemi: .78, sun: .6, rim: .22, lamp: 0, glow: .12, env: 1.1 } };
  const hemi = new T.HemisphereLight(0xffffff, 0x6a5560, 0);
  const sun = new T.DirectionalLight(0xfff2e6, 0); sun.position.set(4, 8, 5.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); sun.shadow.camera.updateProjectionMatrix();
  const rim = new T.DirectionalLight(new T.Color(tk.sakura), 0); rim.position.set(-4, 3, -5);
  const lamp = new T.PointLight(0xffd2a1, 0, 6, 2);
  const glow = new T.PointLight(0xffffff, 0, 3.4, 2);   // the monitor lights the keyboard and the face
  scene.add(hemi, sun, rim, lamp, glow);
  const lights = { hemi, sun, rim, lamp, glow };

  const mat = (color, o) => new T.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: .85 }, o));
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const box = (parent, m, w, h, d, x, y, z) => add(parent, new T.BoxGeometry(w, h, d), m, x, y, z);
  const ball = new T.SphereGeometry(1, 9, 6);
  const blob = (parent, m, sx, sy, sz, x, y, z) => { const o = add(parent, ball, m, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const group = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const D = 1.5;   // height of the desk top

  /* ── Ground: a mat in the card tone, and the shadows on it ── */
  const rugMat = new T.MeshBasicMaterial({ color: new T.Color(tk.card).convertSRGBToLinear() });
  const rug = new T.Mesh(new T.PlaneGeometry(5.6, 4).rotateX(-Math.PI / 2), rugMat); rug.position.set(0, .01, .6); world.add(rug);
  const floor = add(world, new T.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .24 }), 0, .02, 0); floor.castShadow = false;

  /* ── Desk ── */
  const wood = mat('#B98A5E'), steel = mat('#2E2F36', { roughness: .6 }), pinkMat = mat(tk.sakura), hankoMat = mat(tk.hanko, { roughness: .5 });
  const deskG = group(world, 0, 0, 0), rough = [deskG];   // rough: the stand-ins that models/desk.glb replaces
  box(deskG, wood, 4, .1, 1.9, 0, D - .05, 0);
  for (const x of [-1.85, 1.85]) for (const z of [-.8, .8]) box(deskG, steel, .09, D - .1, .09, x, (D - .1) / 2, z);
  box(deskG, steel, 3.7, .06, .06, 0, D - .16, -.8);

  /* ── 1. The screen: professional experience. The page draws the selected company on it. ── */
  const screenG = group(world, 0, D, -.6);
  rough.push(box(screenG, steel, .62, .04, .36, 0, .02, 0), box(screenG, steel, .09, .5, .07, 0, .28, -.04),
    box(screenG, mat('#17181C', { roughness: .5 }), 1.84, 1.08, .06, 0, .95, 0));
  const scr = document.createElement('canvas'); scr.width = 2048; scr.height = 1152;
  const scrTex = new T.CanvasTexture(scr); scrTex.encoding = T.sRGBEncoding; scrTex.anisotropy = 8;
  const scrMesh = new T.Mesh(new T.PlaneGeometry(1.74, .98), new T.MeshBasicMaterial({ map: scrTex })); scrMesh.position.set(0, .95, .032); screenG.add(scrMesh);
  glow.position.set(0, D + .95, -.05);
  let shown = null;
  const mono = '"Geist Mono", ui-monospace, monospace', sans = 'Geist, ui-sans-serif, system-ui, sans-serif';
  const shot = document.createElement('canvas'), photos = {}; shot.width = 1024; shot.height = 576;
  const photo = src => {
    if (!src) return null;
    if (!photos[src]) { photos[src] = new Image(); photos[src].onload = () => drawScreen(); photos[src].src = src; }
    return photos[src].naturalWidth ? photos[src] : null;
  };
  const drawScreen = d => {
    if (d) shown = d;
    if (!shown) return;
    const g = scr.getContext('2d'), W = 1024, H = 576, im = photo(shown.img);
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = tk.background; g.fillRect(0, 0, W, H);
    if (im) {   // the Photo backdrop of the page, inside the screen: kept to the right, it dissolves into the ground under the text and towards the bottom
      const s = shot.getContext('2d'), k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.drawImage(im, (W - w) / 2, (H - h) * .4, w, h);
      s.globalCompositeOperation = 'destination-in';
      for (const [x, y, stops] of [[W, 0, [[.4, .1], [.82, .9]]], [0, H, [[.4, 1], [1, .1]]]]) {
        const fade = s.createLinearGradient(0, 0, x, y);
        stops.forEach(([at, a]) => fade.addColorStop(at, `rgba(0,0,0,${a})`));
        s.fillStyle = fade; s.fillRect(0, 0, W, H);
      }
      // a page opened from a file may not hand its images to WebGL: the screen then keeps its text alone
      try { s.getImageData(0, 0, 1, 1); g.drawImage(shot, 0, 0); } catch {}
    }
    g.fillStyle = tk.card; g.fillRect(0, 0, W, 64);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.strokeStyle = g.fillStyle = tk.hanko; g.lineWidth = 3; g.strokeRect(40, 18, 28, 28); g.fillRect(48, 26, 12, 12);
    g.fillStyle = tk.muted; g.font = `500 24px ${mono}`; g.fillText(shown.label.toUpperCase(), 92, 34);
    g.fillStyle = tk.brand; g.font = `500 36px ${mono}`; g.fillText(shown.when, 64, 166);
    g.fillStyle = tk.foreground;
    let size = 170; do { g.font = `600 ${size}px ${sans}`; size -= 6; } while (g.measureText(shown.name).width > W * .58);   // the name stays off the photo
    g.fillText(shown.name, 58, 282);
    let x = 64; g.font = `500 30px ${sans}`;
    shown.chips.forEach((c, i) => {
      const w = g.measureText(c).width + 44;
      if (x + w > W - 40) return;
      g.fillStyle = i ? tk.fill : tk.sakura; g.fillRect(x, 372, w, 60);
      g.fillStyle = i ? tk.foreground : tk.sakuraFg; g.fillText(c, x + 22, 403);
      x += w + 16;
    });
    scrTex.needsUpdate = true;
  };

  /* ── 5. The keyboard: the stack. Three blossom keys for the three daily tools. ── */
  const kbG = group(world, 0, D, .3); rough.push(kbG);
  box(kbG, mat('#D8D5CE'), 1.3, .05, .46, 0, .025, 0);
  const capGeo = new T.BoxGeometry(.074, .03, .074), capMat = mat('#F4F2ED'), PINK = ['1:4', '2:6', '1:9'];
  const caps = new T.InstancedMesh(capGeo, capMat, 14 * 4 - PINK.length + 8), dummy = new T.Object3D();
  caps.castShadow = caps.receiveShadow = true; kbG.add(caps);
  let n = 0;
  const key = (x, z) => { dummy.position.set(x, .065, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); caps.setMatrixAt(n++, dummy.matrix); };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) {
    const x = -.585 + c * .09, z = -.18 + r * .09;
    if (PINK.includes(r + ':' + c)) add(kbG, capGeo, pinkMat, x, .065, z); else key(x, z);
  }
  for (const c of [0, 1, 2, 3, 10, 11, 12, 13]) key(-.585 + c * .09, .18);
  box(kbG, capMat, .5, .03, .074, 0, .065, .18);
  rough.push(blob(world, capMat, .08, .04, .12, .95, D + .04, .34));   // mouse

  /* ── 6. Me, at the desk: contact. A stand-in figure until the real model exists. ── */
  const me = group(world, 0, 0, 1.22);
  const skin = mat('#E3B091'), hood = mat('#22304F'), cloth = mat('#1F1F25'), hair = mat('#070607'), seat = mat('#3A3B44');
  box(me, seat, .95, .1, .9, 0, .98, .22); box(me, seat, .9, 1.05, .1, 0, 1.6, .7).rotation.x = .12;
  add(me, new T.CylinderGeometry(.05, .05, .72, 6), steel, 0, .58, .25);
  const spoke = new T.BoxGeometry(.08, .06, .5).translate(0, 0, .25);
  for (let k = 0; k < 5; k++) add(me, spoke, steel, 0, .2, .25).rotation.y = k * Math.PI * .4;
  const body = group(me, 0, 0, 0);
  for (const s of [-1, 1]) {
    box(body, cloth, .26, .22, .8, s * .19, 1.14, -.15);
    box(body, cloth, .22, .92, .22, s * .19, .62, -.5);
    box(body, mat('#ECE9E2'), .24, .12, .42, s * .19, .12, -.58);
  }
  const torso = box(body, hood, .78, .9, .44, 0, 1.68, .12); torso.rotation.x = -.1;
  blob(body, hood, .3, .16, .2, 0, 2.12, .3);
  const head = group(body, 0, 2.38, .02);
  blob(head, skin, .26, .29, .27, 0, 0, 0);
  add(head, new T.SphereGeometry(.3, 9, 5, 0, Math.PI * 2, 0, Math.PI * .52), hair, 0, .04, .05).rotation.x = .38;
  blob(head, hair, .2, .12, .17, 0, .3, -.1);
  for (const s of [-1, 1]) box(head, cloth, .13, .08, .02, s * .11, .03, -.262);
  box(head, cloth, .1, .015, .02, 0, .05, -.262);
  const upper = new T.BoxGeometry(.2, .52, .2).translate(0, -.26, 0), fore = new T.BoxGeometry(.17, .5, .17).translate(0, -.25, 0);
  const arms = [-1, 1].map(s => {
    const sh = group(body, s * .49, 2.02, .1), el = group(sh, 0, -.5, 0);
    add(sh, upper, hood); add(el, fore, hood); blob(el, skin, .09, .07, .1, 0, -.52, 0);
    return { sh, el, s };
  });

  /* ── 2. The graduation hat, on four books for four schools: diplomas ── */
  const hatG = group(world, 1.42, D, -.48), ink = mat('#1D1D22');
  let top = 0;
  [[.74, .1, .52, mat('#51627F'), .1], [.7, .08, .5, mat('#E6DFD0'), -.12], [.66, .1, .48, mat('#7C8B72'), .22], [.6, .07, .44, pinkMat, -.05]].forEach(([w, h, d, m, r]) => {
    box(hatG, m, w, h, d, 0, top + h / 2, 0).rotation.y = r; top += h;
  });
  const cap = group(hatG, 0, top, 0); cap.rotation.set(.06, .5, -.05);
  add(cap, new T.CylinderGeometry(.2, .23, .16, 8), ink, 0, .08, 0);
  box(cap, ink, .66, .03, .66, 0, .175, 0);
  add(cap, new T.CylinderGeometry(.03, .03, .03, 6), ink, 0, .2, 0);
  box(cap, pinkMat, .34, .014, .014, .17, .2, 0); box(cap, pinkMat, .014, .22, .014, .335, .09, 0);
  add(cap, new T.CylinderGeometry(.012, .032, .1, 6), pinkMat, .335, -.05, 0);
  const roll = add(hatG, new T.CylinderGeometry(.045, .045, .5, 8).rotateZ(Math.PI / 2), mat('#EFE9DC'), .12, .045, .42); roll.rotation.y = .3;
  add(roll, new T.CylinderGeometry(.05, .05, .05, 8).rotateZ(Math.PI / 2), pinkMat);

  /* ── 3. The box of sushi and the engraved chopsticks: the past as a cook (pieces from prototype/scene.js) ── */
  const sushiG = group(world, 1.4, D, .44); sushiG.rotation.y = -.22;
  const lacquer = mat('#19191C', { roughness: .35 });
  box(sushiG, lacquer, 1.12, .05, .64, 0, .025, 0);
  for (const z of [-.31, .31]) box(sushiG, lacquer, 1.12, .1, .03, 0, .05, z);
  for (const x of [-.545, .545]) box(sushiG, lacquer, .03, .1, .64, x, .05, 0);
  const tray = group(sushiG, 0, .05, -.03); tray.scale.setScalar(.27);
  const rice = mat('#F7F2E8'), nori = mat('#1B2620');
  for (let i = 0; i < 4; i++) {
    const g = group(tray, -1.6 + i * 1.02, 0, 0);
    if (i < 3) blob(g, rice, .3, .2, .5, 0, .14, 0);
    if (i === 0) blob(g, mat('#C8323C'), .32, .09, .6, 0, .33, 0);
    if (i === 1) { blob(g, mat('#FF8A5B'), .32, .09, .6, 0, .33, 0); for (const z of [-.28, -.03, .22]) add(g, new T.BoxGeometry(.36, .02, .035), mat('#FFD9C2'), 0, .405, z).rotation.y = .5; }
    if (i === 2) { add(g, new T.BoxGeometry(.5, .17, .9), mat('#F4C542'), 0, .4, 0); add(g, new T.BoxGeometry(.64, .5, .2), nori, 0, .25, 0); }
    if (i === 3) for (const z of [-.3, .3]) { add(g, new T.CylinderGeometry(.27, .27, .4, 10), nori, 0, .2, z); add(g, new T.CylinderGeometry(.22, .22, .41, 10), rice, 0, .2, z); add(g, new T.CylinderGeometry(.09, .09, .42, 8), mat('#7FB069'), 0, .2, z); }
  }
  blob(tray, mat('#8DBF5A'), .16, .12, .16, 1.75, .1, .78);
  blob(tray, pinkMat, .2, .08, .22, 1.3, .07, .82);
  const Ls = 4.3, rEnd = .18, rTip = .055, flat = Math.SQRT1_2;
  const stickGeo = new T.CylinderGeometry(rEnd, rTip, Ls, 4).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2).translate(-Ls / 2, 0, 0);
  const stickMat = mat('#DDBB8E', { roughness: .7 });
  const sticks = group(sushiG, -.6, .06, .5); sticks.scale.setScalar(.27); sticks.rotation.z = -.025;
  box(sushiG, mat(tk.sakura, { roughness: .4 }), .07, .04, .26, -.46, .02, .5);   // chopstick rest
  const engraved = ['ロアン', 'クレリス'].map((txt, k) => {
    const arm = group(sticks, Ls, 0, k ? .2 : -.2);
    add(arm, stickGeo, stickMat);
    const c = document.createElement('canvas'); c.width = txt.length * 144; c.height = 96;
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    const w = txt.length * .3, mid = .3 + w / 2;
    const label = new T.Mesh(new T.PlaneGeometry(w, .2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    label.position.set(-mid, (rEnd - (rEnd - rTip) * mid / Ls) * flat + .004, 0);
    label.rotation.z = Math.atan((rEnd - rTip) * flat / Ls);
    arm.add(label);
    return { c, tex, txt };
  });
  const engrave = () => engraved.forEach(({ c, tex, txt }) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
    g.font = '84px "Yusei Magic","Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2E1B10';
    [...txt].forEach((ch, i) => g.fillText(ch, 72 + i * 144, 52));
    tex.needsUpdate = true;
  });

  /* ── The wall, and my cars as five framed metal posters (drawPoster, below, paints them). An easter egg: no tag names them.
        A poster lifts off and comes to the visitor; k is how far it is on that way. ── */
  const wallAt = -.99, PW = .56, PH = PW * 1656 / 956;
  const wall = new T.Mesh(new T.PlaneGeometry(4.7, 4.42), rugMat); wall.position.set(.35, 2.22, wallAt - .01); world.add(wall);
  const shade = add(world, new T.PlaneGeometry(4.7, 4.42), new T.ShadowMaterial({ opacity: .24 }), .35, 2.22, wallAt); shade.castShadow = false;
  const frameMat = mat('#0C0C0E', { roughness: .5 });
  const posters = window.POSTERS.map((_, i) => {
    const c = document.createElement('canvas'), tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    const m = new T.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff });   // matte: a gloss turns the blacks of the picture grey
    const mesh = add(world, new T.BoxGeometry(PW, PH, .024), [frameMat, frameMat, frameMat, frameMat, m, frameMat]);
    return { mesh, c, tex, m, home: new T.Vector3(.5 + (i - 2) * .625, 3.79, wallAt + .02), k: 0, v: 0, to: 0, lift: 0 };
  });
  let words = 0, near = -1;
  const paint = i => { drawPoster(posters[i].c, i, words); posters[i].tex.needsUpdate = true; };
  const paintPosters = lang => { if (lang !== undefined) words = lang; posters.forEach((_, i) => paint(i)); };
  window.POSTERS.forEach((c, i) => {
    const im = new Image();
    im.onload = () => {   // a page opened from a file may not hand its images to WebGL: the poster then keeps its big number on a plain ground
      const g = document.createElement('canvas').getContext('2d'); g.drawImage(im, 0, 0);
      try { g.getImageData(0, 0, 1, 1); } catch { return; }
      c.art = im; paint(i);
    };
    im.src = `../../assets/posters/${c.file}.webp`;
  });
  const take = (i, instant) => {   // i comes off the wall, every other one goes back; -1 sends all back
    const go = snap => posters.forEach((o, j) => { o.to = +(j === i); if (snap) { o.k = o.to; o.v = 0; } });
    if (!reduce || instant) return go(instant);
    view.style.opacity = 0; setTimeout(() => { go(true); view.style.opacity = ''; }, 200);   // no flight: the picture fades
  };
  const still = new T.Quaternion(), fwd = new T.Vector3(), out = new T.Vector3();
  const placePosters = dt => {
    const f = frame(0), d = cam.position.distanceTo(look) * .5, tall = Math.min(f.h * .86, f.w * .86 * PH / PW) * 2 * d * TAN / H / PH;
    cam.getWorldDirection(fwd); out.copy(cam.position).addScaledVector(fwd, d);
    posters.forEach((o, i) => {
      for (let n = 0; n < 2; n++) { o.v += (90 * (o.to - o.k) - 19 * o.v) * dt / 2; o.k += o.v * dt / 2; }   // a spring with no bounce: it can be sent back halfway
      if (Math.abs(o.to - o.k) < .0005 && Math.abs(o.v) < .005) { o.k = o.to; o.v = 0; }
      o.lift += ((i === near && !reduce ? .09 : 0) - o.lift) * (1 - Math.exp(-dt * 14));
      const m = o.mesh; m.castShadow = o.k < .1; m.position.copy(o.home); m.position.z += o.lift; m.position.lerp(out, o.k);
      m.quaternion.copy(still).slerp(cam.quaternion, o.k);
      m.scale.setScalar(1 + (tall - 1) * o.k);
      const own = tk.dark ? .3 : .12, lit = own + (.92 - own) * o.k;   // held up, it is read: its own light, whatever the room does
      o.m.emissiveIntensity = lit; o.m.color.setScalar(1 - .9 * o.k);
    });
  };
  const posterBox = i => {   // where a poster is on the screen: x, y, width, height
    const xs = [], ys = [], { mesh } = posters[i]; mesh.updateMatrixWorld();
    for (const x of [-PW / 2, PW / 2]) for (const y of [-PH / 2, PH / 2]) { v.set(x, y, 0).applyMatrix4(mesh.matrixWorld).project(cam); xs.push((v.x + 1) / 2 * W); ys.push((1 - v.y) / 2 * H); }
    const x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
  };

  /* ── Lamp, sakura branch in a vase, a letter stamped with the seal ── */
  const lampG = group(world, 1.02, D, -.8); lampG.rotation.y = 2.36; rough.push(lampG);
  add(lampG, new T.CylinderGeometry(.17, .17, .04, 10), steel, 0, .02, 0);
  add(lampG, new T.CylinderGeometry(.018, .018, .9, 6), steel, -.12, .46, 0).rotation.z = .27;
  add(lampG, new T.CylinderGeometry(.018, .018, .5, 6), steel, -.44, .98, 0).rotation.z = 1.25;
  add(lampG, new T.CylinderGeometry(.07, .2, .22, 8, 1, true), mat('#E9E4DA', { side: T.DoubleSide }), -.7, 1, 0).rotation.z = -.45;
  const bulb = new T.Mesh(new T.SphereGeometry(.06, 8, 6), new T.MeshBasicMaterial({ color: 0xffe2bd })); bulb.position.set(-.72, .95, 0); lampG.add(bulb);
  lamp.position.set(1.5, D + .86, -.28);

  const vaseG = group(world, -1.8, D, -.74), bark = mat('#4A3A40'), R = rng(11), spots = [], up = new T.Vector3(0, 1, 0);
  add(vaseG, new T.CylinderGeometry(.07, .12, .36, 8), mat('#E8E3DA', { roughness: .5 }), 0, .18, 0);
  const limb = (from, dir, len, r, depth) => {
    const p = from.clone(), d = dir.clone(), n = 3;
    for (let i = 0; i < n; i++) {
      d.add(new T.Vector3(R() - .5, (R() - .3) * .6, R() - .5).multiplyScalar(.45)).normalize();
      const q = p.clone().addScaledVector(d, len / n);
      const seg = add(vaseG, new T.CylinderGeometry(r * (1 - (i + 1) / n * .4), r * (1 - i / n * .4), len / n, 5), bark);
      seg.position.copy(p).add(q).multiplyScalar(.5); seg.quaternion.setFromUnitVectors(up, d);
      p.copy(q); spots.push(p.clone());
      if (depth > 0 && R() < .75) limb(p, d.clone().add(new T.Vector3(R() - .5, R() * .4, R() - .5)).normalize(), len * .62, r * .6, depth - 1);
    }
  };
  limb(new T.Vector3(0, .3, 0), new T.Vector3(.32, 1, .12).normalize(), 1.55, .032, 2);
  const blossoms = new T.InstancedMesh(new T.IcosahedronGeometry(.05, 0), pinkMat, spots.length * 4);
  blossoms.castShadow = true; vaseG.add(blossoms);
  spots.forEach((s, i) => { for (let k = 0; k < 4; k++) {
    dummy.position.set(s.x + (R() - .5) * .2, s.y + (R() - .5) * .2, s.z + (R() - .5) * .2);
    dummy.rotation.set(R() * 6, R() * 6, R() * 6); dummy.scale.setScalar(.55 + R() * .8); dummy.updateMatrix();
    blossoms.setMatrixAt(i * 4 + k, dummy.matrix);
  } });

  const letter = document.createElement('canvas'); letter.width = 256; letter.height = 356;
  const letterTex = new T.CanvasTexture(letter); letterTex.encoding = T.sRGBEncoding; letterTex.anisotropy = 8;
  const sheet = add(world, new T.PlaneGeometry(.46, .64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: letterTex, roughness: .9 }), -.72, D + .004, .5);
  sheet.rotation.y = -.2; sheet.castShadow = false;
  const drawLetter = () => {
    const g = letter.getContext('2d');
    g.fillStyle = '#F3EFE6'; g.fillRect(0, 0, 256, 356);
    g.fillStyle = '#C9C3B6'; for (let i = 0; i < 6; i++) g.fillRect(30, 44 + i * 30, i === 5 ? 110 : 196, 5);
    g.strokeStyle = g.fillStyle = tk.hanko; g.lineWidth = 6; g.strokeRect(150, 252, 76, 76);
    g.font = '700 30px "Shippori Mincho","Hiragino Mincho ProN",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [['ク', 206, 274], ['レ', 206, 308], ['リ', 170, 274], ['ス', 170, 308]].forEach(([c, x, y]) => g.fillText(c, x, y));
    letterTex.needsUpdate = true;
  };
  add(world, new T.CylinderGeometry(.04, .04, .2, 8), mat('#3B2A22'), -.5, D + .12, -.2);
  add(world, new T.CylinderGeometry(.043, .043, .02, 8), hankoMat, -.5, D + .01, -.2);

  /* ── The product look: models/desk.glb (built by models/desk.py) takes the place of the rough stand-ins once it has loaded.
        Its metal and glass need something to reflect: a small studio of three light panels, seen only in reflections.
        A page opened from a file cannot load the model and keeps the stand-ins. ── */
  const studio = new T.Scene(), shiny = new Set();
  studio.add(new T.Mesh(new T.BoxGeometry(24, 24, 24), new T.MeshBasicMaterial({ color: 0x17171b, side: T.BackSide })));
  for (const [c, k, w, h, x, y, z] of [[0xffe6cc, 7, 7, 5, -7, 7, 6], [0xcfe0ff, 2.5, 5, 7, 9, 3, 2], [0xffffff, 1.4, 12, 3, 0, 5, -10]]) {
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) }));
    panel.position.set(x, y, z); panel.lookAt(0, 0, 0); studio.add(panel);
  }
  const envMap = new T.PMREMGenerator(renderer).fromScene(studio, .04).texture;
  let strip = null, pinkKey = null;
  if (T.GLTFLoader) new T.GLTFLoader().load('models/desk.glb', ({ scene: g }) => {
    g.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true; o.material.envMap = envMap; o.material.envMapIntensity = 0; shiny.add(o.material);
      if (o.material.map) o.material.map.anisotropy = 8;
      if (o.material.name === 'glow') strip = o.material;
      if (o.material.name === 'sakura') pinkKey = o.material;
    });
    world.add(g); rough.forEach(o => { o.visible = false; }); retheme();
  });

  /* ── Petals: they fall through the whole scene, by time and not by frame ── */
  const P = 34, petalMat = new T.MeshStandardMaterial({ color: tk.sakura, side: T.DoubleSide, flatShading: true, roughness: .9 });
  const petals = new T.InstancedMesh(new T.CircleGeometry(.05, 5).scale(1.35, 1, 1), petalMat, P), rnd = (a, b) => a + Math.random() * (b - a);
  const fall = anywhere => ({ x: rnd(-3.8, 3.8), y: anywhere ? rnd(.1, 5.4) : 5.4, z: rnd(-2.2, 3.4), a: rnd(0, 6.28), b: rnd(0, 6.28), va: rnd(-.9, .9), vy: rnd(.16, .36), vx: rnd(-.14, -.02), ph: rnd(0, 6.28) });
  const flock = Array.from({ length: P }, () => fall(true));
  const placePetals = dt => {
    flock.forEach((p, i) => {
      p.ph += dt * 1.3; p.a += p.va * dt; p.b += dt * .7; p.y -= p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * .12) * dt;
      if (p.y < .04) Object.assign(p, fall(false));
      dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.a, p.b, p.ph * .3); dummy.scale.setScalar(1); dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
  };
  world.add(petals); placePetals(0);

  /* ── What can be picked: one box per object, and the point its tag hangs from ── */
  const hits = [], hitMat = new T.MeshBasicMaterial();
  const hit = (i, w, h, d, x, y, z, parent = world) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), hitMat); m.position.set(x, y, z); m.visible = false; m.userData.i = i; parent.add(m); hits.push(m); };
  hit(1, 1.9, 1.6, .4, 0, D + .8, -.6);
  hit(2, .95, .85, .85, 1.42, D + .35, -.4);
  hit(3, 1.14, .18, .95, 0, .09, .12, sushiG);
  hit(4, 1.35, .14, .5, 0, D + .07, .3);
  hit(5, .85, 1.25, .6, 0, 1.6, 1.32); hit(5, .62, .72, .62, 0, 2.42, 1.24);   // torso and head: the chair is not me
  const anchors = [null, [0, D + 1.36, -.6], [1.42, D + .66, -.48], [1.78, D + .16, .5], [.25, D + .1, .22], [0, 2.78, 1.24]].map(a => a && new T.Vector3(...a));
  const loose = { 2: hatG, 3: sushiG };   // these rise a little under the pointer

  /* ── Camera: one spot per section. dir is where it stands from its subject; r and h are the half
        width and half height the subject needs, so the distance follows the free space of the page. ── */
  const STOPS = [
    { dir: [5.2, 3.1, 6.6], look: [.12, 2.17, .1], r: 2.15, h: 2 },
    { dir: [.45, 1.9, 4.0], look: [0, 2.45, -.6], r: 1.0, h: .6 },   // over the shoulder, high enough for the head to stay off the screen
    { dir: [2.6, 1.1, 1.15], look: [1.42, 1.92, -.46], r: .95, h: .72 },
    { dir: [1.2, 1.5, 2.1], look: [1.38, 1.6, .47], r: .9, h: .6 },
    { dir: [2.0, 2.3, .5], look: [.05, 1.6, .32], r: .95, h: .62 },
    { dir: [3.0, .45, -1.0], look: [0, 2.1, 1.15], r: .95, h: .95 },
  ].map(s => ({ dir: new T.Vector3(...s.dir).normalize(), look: new T.Vector3(...s.look), r: s.r, h: s.h }));
  const look = new T.Vector3(), dir = new T.Vector3(), side = new T.Vector3(), v = new T.Vector3(), TAN = Math.tan(cam.fov * Math.PI / 360);
  let W = 1, H = 1, p = progress(), cut = Math.round(p), last = performance.now(), hot = -1, px = 0, py = 0, mx = 0, my = 0, wave = 0;
  const dist = (s, f) => Math.max(s.r * H / (f.w * TAN), s.h * H / (f.h * TAN));
  const pose = () => {
    const i = Math.min(STOPS.length - 2, Math.floor(p)), t = Math.min(1, Math.max(0, p - i)), e = t * t * (3 - 2 * t), arc = Math.sin(e * Math.PI);
    const A = STOPS[i], B = STOPS[i + 1], fa = frame(i), fb = frame(i + 1), mix = (a, b) => a + (b - a) * e;
    look.lerpVectors(A.look, B.look, e); look.y += arc * .15;
    dir.lerpVectors(A.dir, B.dir, e); dir.y += arc * .22; dir.normalize();
    const d = mix(dist(A, fa), dist(B, fb)) * (1 + arc * .12);
    cam.position.copy(look).addScaledVector(dir, d);
    side.crossVectors(dir, up).normalize();
    cam.position.addScaledVector(side, -mx * d * .018); cam.position.y += -my * d * .012;
    cam.lookAt(look);
    cam.setViewOffset(W, H, (.5 - mix(fa.x, fb.x)) * W, (.5 - mix(fa.y, fb.y)) * H, W, H);
  };

  const tick = now => {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
    const to = progress(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
    if (reduce) {            // no flight: the picture fades, the camera is already on its next spot when it returns
      const s = Math.round(to);
      if (s !== cut) { cut = s; view.style.opacity = 0; setTimeout(() => { p = s; view.style.opacity = ''; }, 200); }
    } else {
      p += (to - p) * (1 - Math.exp(-dt * 12));
      mx += (px - mx) * k; my += (py - my) * k;
      placePetals(dt);
      torso.scale.y = 1 + Math.sin(t * 1.6) * .008;
    }
    const L = LIGHT[tk.dark ? 'dark' : 'light'];
    for (const n in lights) lights[n].intensity += (L[n] - lights[n].intensity) * k;
    shiny.forEach(m => { m.envMapIntensity += (L.env - m.envMapIntensity) * k; });
    if (strip) strip.emissiveIntensity = lamp.intensity / LIGHT.dark.lamp;   // the light strip is off with the lamp
    for (const i in loose) loose[i].position.y += (D + (+i === hot && !reduce ? .07 : 0) - loose[i].position.y) * (1 - Math.exp(-dt * 14));
    // at the contact spot the figure turns to the visitor and raises a hand
    wave += (Math.min(1, Math.max(0, (p - 4.4) / .5)) - wave) * k;
    const w = wave * wave * (3 - 2 * wave), type = reduce ? 0 : Math.sin(t * 9) * .035 * (1 - w);
    head.rotation.y = -w * .95; head.rotation.x = -w * .06; body.rotation.y = -w * .3;
    arms.forEach(({ sh, el, s }) => {
      const u = s < 0 ? w : 0;
      sh.rotation.set(.9 + u, 0, s * -.24 * (1 - u));
      el.rotation.set(.45 * (1 - u) + type * s + u * (1.24 + (reduce ? 0 : Math.sin(t * 6.5) * .28)), 0, 0);
    });
    pose(); placePosters(dt);
    renderer.render(scene, cam);
    onTick(p, Math.max(...posters.map(o => o.k)));
  };

  const size = () => {
    W = view.clientWidth; H = view.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 821 ? 1.5 : 2));
    renderer.setSize(W, H, false); cam.aspect = W / H;
  };
  const retheme = () => {
    tk = tokens();
    pinkMat.color.set(tk.sakura); petalMat.color.set(tk.sakura); rim.color.set(tk.sakura); rugMat.color.set(tk.card).convertSRGBToLinear(); hankoMat.color.set(tk.hanko);
    if (pinkKey) pinkKey.color.set(tk.sakura).convertSRGBToLinear();
    drawScreen(); drawLetter();
  };
  const project = i => { v.copy(anchors[i]); if (loose[i]) v.y += loose[i].position.y - D; v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const setHot = i => { if (i === hot) return; hot = i; view.style.cursor = i > 0 ? 'pointer' : ''; onHot(i); };

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const hitAt = e => {
    ndc.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); ray.setFromCamera(ndc, cam);
    const h = ray.intersectObjects(hits)[0]; return h ? h.object.userData.i : -1;
  };
  let down = null;
  view.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; setHot(hitAt(e)); });
  view.addEventListener('pointerleave', () => { px = py = 0; setHot(-1); });
  view.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  view.addEventListener('pointerup', e => {
    const tap = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8; down = null;
    if (tap) { const i = hitAt(e); if (i > 0) onPick(i); }
  });
  addEventListener('resize', size);
  document.fonts?.ready.then(() => { engrave(); drawScreen(); drawLetter(); paintPosters(); });
  size(); engrave(); drawLetter(); paintPosters(); pose(); requestAnimationFrame(tick);
  // ponytail: draws every frame, even when nothing moves. Draw on change only if a phone's battery asks for it.
  return { retheme, setScreen: drawScreen, paintPosters, take, posterBox, setNear: i => { near = i; }, setHot, project, size };
};

// The five car posters on the wall above the desk: an easter egg. createDesk hangs them and brings them forward.
// drawPoster(canvas, i, lang) paints poster i. A new car is one entry of POSTERS and one image, 9:16, in assets/posters/.
// The images are Loan's, made with an image generator, and shown as they are; the words are added here, in both languages.
window.POSTERS = [
  { y: '2021', name: ['BMW 1 Series', 'BMW Série 1'], note: ['Dark grey', 'Gris foncé'], big: '1', file: '2021-1-series', ground: '#2D3644', ink: '#EDEAE4' },
  { y: '2024', name: ['BMW 4 Series', 'BMW Série 4'], note: ['Gran Coupé', 'Gran Coupé'], big: '4', file: '2024-4-series', ground: '#152A47', ink: '#EDEAE4' },
  { y: '2025', name: ['BMW 1 Series', 'BMW Série 1'], note: ['White', 'Blanc'], big: '1', file: '2025-1-series', ground: '#C4B9BB', ink: '#2B2326' },
  { y: '2024', name: ['BMW iX1', 'BMW iX1'], note: ['Grey', 'Gris'], big: 'iX1', file: '2024-ix1', ground: '#1E2F52', ink: '#EDEAE4' },
  { y: '2025', name: ['BMW i4', 'BMW i4'], note: ['Black', 'Noir'], big: 'i4', file: '2025-i4', ground: '#152541', ink: '#EDEAE4' },
];
window.drawPoster = (canvas, i, lang) => {
  const g = canvas.getContext('2d'), W = 900, H = 1600, F = 28, p = window.POSTERS[i], sans = 'Geist, ui-sans-serif, system-ui, sans-serif';
  const [make, ...rest] = p.name[lang].split(' '), model = rest.join(' ');
  const fit = (txt, size, wide) => { do { g.font = `600 ${size}px ${sans}`; size -= 4; } while (g.measureText(txt).width > wide); };
  const line = (txt, y, size, weight, gap) => { g.font = `${weight} ${size}px ${sans}`; g.letterSpacing = `${gap}px`; g.fillText(txt, W / 2 + ('letterSpacing' in CanvasRenderingContext2D.prototype ? gap / 2 : 0), y); g.letterSpacing = '0px'; };
  canvas.width = W + 2 * F; canvas.height = H + 2 * F;
  g.fillStyle = '#0C0C0E'; g.fillRect(0, 0, canvas.width, canvas.height); g.translate(F, F);   // the frame, around the whole picture
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.fillStyle = p.ground; g.fillRect(0, 0, W, H);
  g.fillStyle = p.ink; g.textAlign = 'center';
  if (p.art) { const k = Math.max(W / p.art.naturalWidth, H / p.art.naturalHeight), w = p.art.naturalWidth * k, h = p.art.naturalHeight * k; g.drawImage(p.art, (W - w) / 2, (H - h) / 2, w, h); }
  else { g.globalAlpha = .5; fit(p.big, 760, W - 160); g.fillText(p.big, W / 2, 1080); g.globalAlpha = 1; }
  line(make, 160, 46, 500, 18); line(model, 256, 72, 500, 12); line(p.y, 334, 44, 500, 12);
  g.globalAlpha = .6; g.fillRect(W / 2 - 70, 384, 140, 3); g.globalAlpha = 1;
};
