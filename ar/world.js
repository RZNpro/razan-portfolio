/* The storybook world: a leather book that opens on the business card, golden roots and blossoms
   across its pages, and Razan's painted world rising as pop-up layers, with five places to visit.
   Units: the card is 1 wide (MindAR's target width). World y is up, +z points toward the viewer. */
import * as THREE from "three";

const ART = "../assets/img/art/";
const GOLD = 0xc9a45c, GOLD_LIGHT = 0xe8c66e;
const loader = new THREE.TextureLoader();

function tex(url) { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const ease = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  back: (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const phase = (t, a, b) => clamp01((t - a) / (b - a));

/* ---------- painted textures made in code ---------- */
function leatherTex(title) {
  return canvasTex(1024, 1280, (g, w, h) => {
    const bg = g.createRadialGradient(w * 0.5, h * 0.42, 60, w * 0.5, h * 0.5, w * 0.9);
    bg.addColorStop(0, "#2b4536"); bg.addColorStop(1, "#16241c"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = "#C9A45C"; g.lineWidth = 10; g.strokeRect(56, 56, w - 112, h - 112);
    g.lineWidth = 3; g.strokeRect(84, 84, w - 168, h - 168);
    // corner leaves
    g.fillStyle = "#C9A45C";
    [[84, 84, 1, 1], [w - 84, 84, -1, 1], [84, h - 84, 1, -1], [w - 84, h - 84, -1, -1]].forEach(([x, y, sx, sy]) => {
      g.save(); g.translate(x, y); g.scale(sx, sy);
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(40 + k * 34, 26 + k * 6, 26, 9, 0.5, 0, Math.PI * 2); g.fill(); }
      g.restore();
    });
    if (title) {
      g.textAlign = "center"; g.direction = "rtl";
      g.fillStyle = "#E8C66E"; g.font = "700 190px 'Aref Ruqaa'"; g.fillText("رزان", w / 2, h * 0.47);
      g.fillRect(w / 2 - 110, h * 0.53, 220, 6);
      g.font = "600 64px 'IBM Plex Sans Arabic'"; g.fillText("ما وراء الأفكار", w / 2, h * 0.63);
      g.direction = "ltr"; g.font = "700 34px Manrope"; g.letterSpacing = "14px"; g.fillText("BEYOND IDEAS", w / 2 + 7, h * 0.72);
    }
  });
}
function pageTex() {
  return canvasTex(1024, 1280, (g, w, h) => {
    g.fillStyle = "#f6f0e2"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(120,90,50,${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    const v = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.85);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(110,80,40,.22)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(201,164,92,.55)"; g.lineWidth = 3; g.strokeRect(46, 46, w - 92, h - 92);
  });
}
function edgeTex() {
  return canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = "#eadfc6"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(120,95,60,${0.12 + Math.random() * 0.12})`; g.fillRect(0, y, w, 1); }
  });
}
function softTex(inner, outer) {
  return canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}
function cloudTex(seed) {
  return canvasTex(256, 160, (g, w, h) => {
    let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 14; i++) {
      const x = w * (0.2 + rnd() * 0.6), y = h * (0.45 + rnd() * 0.25), r = 26 + rnd() * 40;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(0.6, "rgba(246,242,250,.55)"); gr.addColorStop(1, "rgba(240,236,248,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  });
}
function blossomTex(petal, petal2) {
  return canvasTex(128, 128, (g) => {
    g.translate(64, 64);
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate((i / 5) * Math.PI * 2);
      const gr = g.createLinearGradient(0, 0, 0, -50); gr.addColorStop(0, petal2); gr.addColorStop(1, petal);
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, -28, 17, 27, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    g.fillStyle = "#E8C66E"; g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#b8863b"; for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.arc(Math.cos(a) * 7, Math.sin(a) * 7, 2, 0, 7); g.fill(); }
  });
}
function labelTex(text, sub) {
  const c = document.createElement("canvas"); const g = c.getContext("2d");
  g.font = "700 46px 'IBM Plex Sans Arabic'"; const tw = g.measureText(text).width;
  g.font = "600 26px 'IBM Plex Sans Arabic'"; const sw = sub ? g.measureText(sub).width : 0;
  const w = Math.ceil(Math.max(tw, sw) + 70), h = sub ? 118 : 80; c.width = w; c.height = h;
  g.fillStyle = "rgba(250,247,240,.93)"; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 26); g.fill();
  g.strokeStyle = "#C9A45C"; g.lineWidth = 3; g.stroke();
  g.textAlign = "center"; g.direction = "rtl"; g.fillStyle = "#2F4738";
  g.font = "700 46px 'IBM Plex Sans Arabic'"; g.fillText(text, w / 2, 56);
  if (sub) { g.fillStyle = "#80604A"; g.font = "600 26px 'IBM Plex Sans Arabic'"; g.fillText(sub, w / 2, 96); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { t, aspect: w / h };
}
function softCrop(img, sx, sy, sw, sh, fade, outW) {
  // a crop of a painting with feathered sides, so each pop-up layer melts at its edges instead of a hard cut
  // fade: [left, right, top, bottom] as fractions of the crop
  const w = outW, h = Math.round(outW * sh / sw);
  return canvasTex(w, h, (g) => {
    g.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    g.globalCompositeOperation = "destination-in";
    const [l, r, t, b] = fade;
    const hx = g.createLinearGradient(0, 0, w, 0);
    hx.addColorStop(0, l ? "rgba(0,0,0,0)" : "#000"); hx.addColorStop(Math.max(l, 0.001), "#000"); hx.addColorStop(Math.min(1 - r, 0.999), "#000"); hx.addColorStop(1, r ? "rgba(0,0,0,0)" : "#000");
    g.fillStyle = hx; g.fillRect(0, 0, w, h);
    const vy = g.createLinearGradient(0, 0, 0, h);
    vy.addColorStop(0, t ? "rgba(0,0,0,0)" : "#000"); vy.addColorStop(Math.max(t, 0.001), "#000"); vy.addColorStop(Math.min(1 - b, 0.999), "#000"); vy.addColorStop(1, b ? "rgba(0,0,0,0)" : "#000");
    g.fillStyle = vy; g.fillRect(0, 0, w, h);
  });
}
function loadImg(src) { return new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; }); }

/* ---------- the world ---------- */
export async function buildWorld({ places, social, lang = "ar", reduced = false }) {
  const root = new THREE.Group();
  const [skyImg, fgImg] = await Promise.all([loadImg(ART + "sky.webp"), loadImg(ART + "foreground.webp")]);

  /* lights */
  const lights = new THREE.Group();
  lights.add(new THREE.HemisphereLight(0xfff6e6, 0x2a3a30, 0.95));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.05); sun.position.set(-0.6, 1.2, 0.8); lights.add(sun);
  const glow = new THREE.PointLight(0xffd38a, 0, 1.2, 2); glow.position.set(0, 0.18, 0.05); lights.add(glow);
  root.add(lights);

  /* ----- the book ----- */
  const HALF = 0.45, D = 0.54, C = 0.012, P = 0.016, CW = 0.462, CD = 0.56, Y0 = C + P;
  const book = new THREE.Group(); root.add(book);
  const leather = new THREE.MeshStandardMaterial({ map: leatherTex(false), roughness: 0.75, metalness: 0.05 });
  const leatherFront = new THREE.MeshStandardMaterial({ map: leatherTex(true), roughness: 0.6, metalness: 0.1 });
  const leatherSide = new THREE.MeshStandardMaterial({ color: 0x1a2b21, roughness: 0.8 });
  const paper = new THREE.MeshStandardMaterial({ map: pageTex(), roughness: 0.95 });
  const edge = new THREE.MeshStandardMaterial({ map: edgeTex(), roughness: 1 });
  const box = (w, h, d, mats) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);

  const backCover = box(CW, C, CD, [leatherSide, leatherSide, leather, leather, leatherSide, leatherSide]);
  backCover.position.set(-CW / 2, C / 2, 0); book.add(backCover);
  const leftPages = box(HALF, P, D, [edge, edge, paper, paper, edge, edge]);
  leftPages.position.set(-HALF / 2, C + P / 2, 0); book.add(leftPages);
  const spine = box(0.02, Y0 + C, CD, leatherSide); spine.position.set(0, (Y0 + C) / 2 - 0.004, 0); spine.scale.x = 0.6; book.add(spine);

  const leaf = new THREE.Group(); leaf.position.set(0, Y0, 0); book.add(leaf);
  const rightPages = box(HALF, P, D, [edge, edge, paper, paper, edge, edge]);
  rightPages.position.set(-HALF / 2, P / 2, 0); leaf.add(rightPages);
  const frontCover = box(CW, C, CD, [leatherSide, leatherSide, leatherFront, leather, leatherSide, leatherSide]);
  frontCover.position.set(-CW / 2, P + C / 2, 0); leaf.add(frontCover);

  // warm light that spills out of the pages as the book opens
  const spill = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,226,160,.9)", "rgba(255,210,140,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  spill.scale.set(0.9, 0.5, 1); spill.position.set(0, Y0 + 0.08, 0); root.add(spill);

  /* ----- everything that grows from the open pages ----- */
  const stage = new THREE.Group(); stage.position.y = Y0 + 0.001; root.add(stage);

  // golden roots spreading from the spine across both pages
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, emissive: 0x6b4a1a, emissiveIntensity: 0.6, roughness: 0.5, metalness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD_LIGHT, emissive: GOLD, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.8 });
  const roots = [];
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const tips = [];
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, z0 = -0.2 + (i / 9) * 0.4;
    const pts = [new THREE.Vector3(0, 0.002, z0)];
    let x = 0, z = z0;
    for (let k = 1; k <= 5; k++) { x += side * (0.06 + rnd() * 0.035); z += (rnd() - 0.5) * 0.08; z = Math.max(-0.24, Math.min(0.24, z)); pts.push(new THREE.Vector3(Math.max(-0.42, Math.min(0.42, x)), 0.002 + rnd() * 0.004, z)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 48, i % 3 === 0 ? 0.0042 : 0.003, 6, false);
    const m = new THREE.Mesh(geo, i % 3 === 0 ? goldMat : rootMat); m.geometry.setDrawRange(0, 0); stage.add(m);
    roots.push({ m, n: geo.index.count, start: rnd() * 0.5 });
    tips.push(pts[pts.length - 1], pts[3]);
    // a small branch
    const b0 = curve.getPoint(0.45), bpts = [b0, b0.clone().add(new THREE.Vector3(side * 0.05, 0.002, (rnd() - 0.5) * 0.09)), b0.clone().add(new THREE.Vector3(side * 0.09, 0.003, (rnd() - 0.5) * 0.14))];
    const bg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bpts), 20, 0.0022, 5, false);
    const bm = new THREE.Mesh(bg, rootMat); bm.geometry.setDrawRange(0, 0); stage.add(bm);
    roots.push({ m: bm, n: bg.index.count, start: 0.4 + rnd() * 0.4 });
    tips.push(bpts[2]);
  }

  // blossoms that open along the roots
  const pinkTex = blossomTex("#F7C3D5", "#E98AAE"), ivoryTex = blossomTex("#FFF8E8", "#F1DDB0");
  const blossoms = tips.map((p, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 3 ? pinkTex : ivoryTex, transparent: true, depthWrite: false }));
    s.position.copy(p).add(new THREE.Vector3(0, 0.012, 0)); s.scale.setScalar(0.0001); s.userData = { size: 0.026 + (i % 4) * 0.005, d: (i % 7) * 0.12 };
    stage.add(s); return s;
  });

  /* pop-up layers: each stands up from the page around its own hinge */
  const pops = [];
  function popup(mesh, { x = 0, z = 0, tilt = -0.18, at = 0, dur = 1.1 }) {
    const hinge = new THREE.Group(); hinge.position.set(x, 0, z); hinge.rotation.x = -Math.PI / 2; hinge.add(mesh); stage.add(hinge);
    pops.push({ hinge, tilt, at, dur }); return hinge;
  }
  const plane = (w, h, map, extra = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, ...extra }));
    m.position.y = h / 2; return m;
  };

  // the sky, as the theatre's backdrop
  const sky = plane(0.98, 0.5, softCrop(skyImg, 0, 0, 1680, 857, [0.22, 0.22, 0.3, 0.06], 1024), { depthWrite: false, alphaTest: 0 });
  popup(sky, { z: -0.25, tilt: -0.08, at: 2.1 });

  // the floating islets and the balloon
  const islets = plane(0.13, 0.117, tex(ART + "islets.webp")); islets.position.y += 0.2;
  popup(islets, { x: 0.37, z: -0.17, tilt: -0.12, at: 3.0 });

  // the island itself, with its places
  const IW = 0.76, IH = IW * 755 / 1182;
  const islandFloat = new THREE.Group();
  const island = plane(IW, IH, tex(ART + "island.webp")); islandFloat.add(island);
  const islandHinge = popup(islandFloat, { z: -0.05, tilt: -0.24, at: 2.5, dur: 1.4 });

  const balloon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(ART + "balloon.webp"), transparent: true, depthWrite: false, opacity: 0 }));
  balloon.scale.set(0.035, 0.035 * 1.6, 1); stage.add(balloon);

  // foreground trees, cut from the map's own foreground painting, at both front corners
  function fgCut(u0, u1, w, fade) {
    const sx = u0 * 1680, sw = (u1 - u0) * 1680, sy = 888 * 0.38, sh = 888 * 0.62;
    const h = w * sh / sw; return plane(w, h, softCrop(fgImg, sx, sy, sw, sh, fade, 512), { alphaTest: 0.01 });
  }
  popup(fgCut(0, 0.3, 0.3, [0, 0.3, 0, 0.08]), { x: -0.33, z: 0.19, tilt: -0.1, at: 2.9 });
  popup(fgCut(0.74, 1, 0.26, [0.3, 0, 0, 0.08]), { x: 0.35, z: 0.2, tilt: -0.1, at: 3.1 });

  // clouds drifting around the island's foot
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(11 + i * 17), transparent: true, depthWrite: false, opacity: 0 }));
    const w = 0.12 + rnd() * 0.14; s.scale.set(w, w * 0.62, 1);
    s.position.set(-0.45 + rnd() * 0.9, 0.05 + rnd() * 0.1, -0.24 + rnd() * 0.2);
    s.userData = { v: 0.004 + rnd() * 0.008, o: 0.55 + rnd() * 0.35 };
    stage.add(s); clouds.push(s);
  }

  // gold dust rising through the scene
  const N = 220, dust = new Float32Array(N * 3), speeds = new Float32Array(N);
  for (let i = 0; i < N; i++) { dust[i * 3] = (rnd() - 0.5) * 0.9; dust[i * 3 + 1] = rnd() * 0.5; dust[i * 3 + 2] = (rnd() - 0.5) * 0.5; speeds[i] = 0.01 + rnd() * 0.02; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dm = new THREE.PointsMaterial({ map: softTex("rgba(255,236,180,1)", "rgba(255,220,150,0)"), size: 0.012, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const points = new THREE.Points(dg, dm); stage.add(points);

  /* ----- the five places ----- */
  const glowTex = softTex("rgba(255,230,160,1)", "rgba(255,210,120,0)");
  const pickables = [], markers = [];
  places.forEach((pl, i) => {
    const u = (pl.pos[0] - 467) / 1182, v = (pl.pos[1] - 39) / 755;
    const g = new THREE.Group(); g.position.set((u - 0.5) * IW, IH / 2 + (0.5 - v) * IH + 0, 0.004);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.06); g.add(halo);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); g.add(orb);
    const lb = labelTex(pl.name, pl.sub);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: lb.t, transparent: true, depthWrite: false, depthTest: false }));
    const lh = 0.034; label.scale.set(lh * lb.aspect, lh, 1); label.position.set(0, 0.04, 0.004); label.center.set(0.5, 0); label.renderOrder = 10; g.add(label);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.016, 0.24, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 0.12; g.add(beam);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { place: pl.id }; g.add(hit); pickables.push(hit);
    g.scale.setScalar(0.0001); island.add(g); g.position.y -= IH / 2; // island plane is centred on its mesh
    markers.push({ id: pl.id, g, halo, label, beam, i });
  });

  /* ----- the gateway's objects: portal, crystal, letter, lantern ----- */
  const gate = new THREE.Group(); gate.position.set(0.06, 0, 0.12); stage.add(gate);
  const objs = [];
  function addObj(id, mesh, x, z, lift, name) {
    const g = new THREE.Group(); g.position.set(x, lift, z); g.add(mesh);
    const lb = labelTex(name); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lb.t, transparent: true, depthWrite: false }));
    const lh = 0.02; s.scale.set(lh * lb.aspect, lh, 1); s.center.set(0.5, 1); s.position.y = -0.03; g.add(s);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { social: id }; g.add(hit); pickables.push(hit);
    g.scale.setScalar(0.0001); gate.add(g); objs.push({ id, g, mesh, base: lift }); return g;
  }
  // LinkedIn: a ring portal with a turning blue-gold swirl
  const portal = new THREE.Group();
  portal.add(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0035, 12, 48), goldMat));
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 48), new THREE.MeshBasicMaterial({
    map: canvasTex(256, 256, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); r.addColorStop(0, "#fffbe8"); r.addColorStop(0.35, "#7fb6e6"); r.addColorStop(1, "#1d4f8a");
      g.fillStyle = r; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(255,240,200,.55)"; g.lineWidth = 5;
      for (let k = 0; k < 6; k++) { g.beginPath(); for (let a = 0; a < 9; a += 0.1) { const rr = a * 13; g.lineTo(w / 2 + Math.cos(a + k) * rr, w / 2 + Math.sin(a + k) * rr); } g.stroke(); }
    }), transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  portal.add(swirl); portal.userData.swirl = swirl;
  addObj("linkedin", portal, -0.1, 0.0, 0.05, "LinkedIn");
  // GitHub: a slowly turning crystal
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), new THREE.MeshStandardMaterial({ color: 0xbfe6dc, emissive: 0x2f6b5c, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.3, flatShading: true, transparent: true, opacity: 0.92 }));
  crystal.scale.y = 1.5; addObj("github", crystal, -0.02, -0.05, 0.05, "GitHub");
  // Email: a sealed letter
  const letter = new THREE.Group();
  const env = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.034, 0.002), new THREE.MeshStandardMaterial({ map: canvasTex(256, 174, (g, w, h) => {
    g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d9c9a4"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.58); g.lineTo(w, 0); g.stroke();
    g.strokeStyle = "#C9A45C"; g.strokeRect(6, 6, w - 12, h - 12);
  }), roughness: 0.9 }));
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 20), new THREE.MeshStandardMaterial({ color: 0x8e2b3a, roughness: 0.5, metalness: 0.2 }));
  seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.002, 0.002);
  letter.add(env, seal); addObj("email", letter, 0.06, 0.02, 0.045, lang === "ar" ? "البريد" : "Email");
  // WhatsApp: a small lantern
  const lantern = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.026, 6), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc35a, emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.012, 6), goldMat); cap.position.y = 0.019;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 6), goldMat); base.position.y = -0.015;
  const lglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); lglow.scale.setScalar(0.07);
  lantern.add(glass, cap, base, lglow); addObj("whatsapp", lantern, 0.13, -0.04, 0.04, lang === "ar" ? "واتساب" : "WhatsApp");

  /* ----- timeline ----- */
  let t0 = null, selected = null;
  const END = 6.4;
  function play(now) { t0 = now; }
  function done() { return t0 !== null && (performance.now() / 1000 - t0) > END; }
  function select(id) { selected = id; }

  function update(now) {
    const tRaw = t0 === null ? 0 : now - t0;
    const t = reduced ? (t0 === null ? 0 : END + 1) : tRaw;

    // the book: a small lift, then the cover swings open over the spine (right-to-left book)
    const open = ease.io(phase(t, 0.5, 2.1));
    leaf.rotation.z = -Math.PI * open;
    book.position.x = (1 - open) * (HALF / 2);
    book.position.y = Math.sin(phase(t, 0, 0.9) * Math.PI) * 0.012;
    spill.material.opacity = 0.55 * Math.sin(phase(t, 1.2, 3.6) * Math.PI);
    glow.intensity = 0.7 * ease.out(phase(t, 1.5, 3.5));

    // roots then blossoms
    const grow = phase(t, 1.8, 4.2);
    roots.forEach((r) => { const k = ease.out(clamp01((grow - r.start * 0.5) / 0.6)); r.m.geometry.setDrawRange(0, Math.floor(r.n * k / 6) * 6); });
    blossoms.forEach((b, i) => {
      const k = ease.back(phase(t, 3.2 + b.userData.d * 1.4, 3.9 + b.userData.d * 1.4));
      const sway = 1 + Math.sin(now * 1.3 + i) * 0.04;
      b.scale.setScalar(Math.max(0.0001, b.userData.size * k * sway));
      b.material.rotation = Math.sin(now * 0.5 + i) * 0.2;
    });

    // pop-ups stand up from the page
    pops.forEach((p) => { const k = ease.back(phase(t, p.at, p.at + p.dur)); p.hinge.rotation.x = -Math.PI / 2 + (Math.PI / 2 + p.tilt) * k; p.hinge.visible = k > 0.001; });
    islandFloat.position.y = ease.io(phase(t, 3.6, 5)) * 0.05 + Math.sin(now * 0.8) * 0.004 * phase(t, 5, 6);

    // atmosphere
    const air = ease.out(phase(t, 3, 5));
    clouds.forEach((c) => { c.material.opacity = c.userData.o * air; c.position.x += c.userData.v * 0.016; if (c.position.x > 0.55) c.position.x = -0.55; });
    dm.opacity = 0.85 * air;
    const pos = dg.attributes.position;
    for (let i = 0; i < N; i++) { let y = pos.array[i * 3 + 1] + speeds[i] * 0.016; if (y > 0.55) y = 0; pos.array[i * 3 + 1] = y; }
    pos.needsUpdate = true;
    balloon.material.opacity = air; balloon.position.set(-0.25 + Math.sin(now * 0.12) * 0.08, 0.36 + Math.sin(now * 0.5) * 0.01, -0.12);

    // places appear one by one; the chosen one gets a beam of light
    markers.forEach((m) => {
      const k = ease.back(phase(t, 4.6 + m.i * 0.18, 5.2 + m.i * 0.18));
      const on = selected === m.id, dim = selected && !on;
      m.g.scale.setScalar(Math.max(0.0001, k * (on ? 1.25 : 1)));
      m.halo.material.opacity = (dim ? 0.35 : 0.8) + Math.sin(now * 2.4 + m.i) * 0.2;
      m.label.material.opacity = dim ? 0.55 : 1;
      m.beam.material.opacity += ((on ? 0.28 : 0) - m.beam.material.opacity) * 0.1;
    });
    objs.forEach((o, i) => {
      const k = ease.back(phase(t, 5.1 + i * 0.15, 5.7 + i * 0.15));
      o.g.scale.setScalar(Math.max(0.0001, k * (selected === o.id ? 1.2 : 1)));
      o.g.position.y = o.base + Math.sin(now * 1.4 + i * 1.7) * 0.004;
    });
    portal.userData.swirl.rotation.z -= 0.02;
    crystal.rotation.y += 0.012;
    letter.rotation.z = Math.sin(now * 1.1) * 0.12;
  }

  // world-space position of a place (for the camera in the no-camera view)
  function placeWorld(id) { const m = markers.find((x) => x.id === id); const v = new THREE.Vector3(); if (m) m.g.getWorldPosition(v); else gate.getWorldPosition(v); return v; }

  return { root, update, play, done, select, pickables, placeWorld };
}
