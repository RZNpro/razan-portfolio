/* The storybook world: a ring of light opens on the business card, a leather book (modelled in Blender,
   ar/tools/book.py) rises out of it and opens, and Razan's painted world rises from its pages as pop-up
   layers, with five places to visit and the contact objects in front.
   Units: the card is 1 wide (MindAR's target width). World y is up, +z points toward the viewer. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const ART = "../assets/img/art/";
const GOLD = 0xc9a45c, GOLD_LIGHT = 0xe8c66e;
const loader = new THREE.TextureLoader();

function tex(url) { const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function canvasTex(w, h, draw, flipY = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = flipY; return t;
}
const ease = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  back: (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const phase = (t, a, b) => clamp01((t - a) / (b - a));
function loadImg(src) { return new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = no; i.src = src; }); }

/* ---------- textures for the Blender book (glTF UVs: flipY = false) ---------- */
function leatherTex(title) {
  return canvasTex(1024, 1200, (g, w, h) => {
    const bg = g.createRadialGradient(w * 0.5, h * 0.42, 60, w * 0.5, h * 0.5, w * 0.95);
    bg.addColorStop(0, "#284636"); bg.addColorStop(1, "#14241b"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "0,0,0" : "255,255,255"},${Math.random() * 0.045})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    if (!title) return;
    // a blind-tooled panel and the title, in gold leaf
    g.strokeStyle = "rgba(212,179,106,.85)"; g.lineWidth = 4; g.beginPath(); g.roundRect(80, 80, w - 160, h - 160, 26); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.roundRect(98, 98, w - 196, h - 196, 20); g.stroke();
    g.textAlign = "center"; g.direction = "rtl"; g.fillStyle = "#E3C278";
    g.font = "700 200px 'Aref Ruqaa'"; g.fillText("رزان", w / 2, h * 0.47);
    g.fillRect(w / 2 - 90, h * 0.535, 180, 4);
    g.font = "600 58px 'IBM Plex Sans Arabic'"; g.fillText("ما وراء الأفكار", w / 2, h * 0.64);
    g.direction = "ltr"; g.font = "700 30px Manrope"; g.letterSpacing = "14px"; g.fillText("BEYOND IDEAS", w / 2 + 7, h * 0.72);
  }, false);
}
function spreadTex(islandImg) {
  // both pages as one sheet: warm paper, a soft gutter shadow, and the map printed faintly like an old storybook plate
  return canvasTex(2048, 1228, (g, w, h) => {
    g.fillStyle = "#f3ecdb"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(120,90,50,${Math.random() * 0.045})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.save(); g.globalAlpha = 0.16; g.filter = "grayscale(1) sepia(.9) contrast(1.1)";
    const iw = w * 0.74, ih = iw * islandImg.height / islandImg.width; g.drawImage(islandImg, (w - iw) / 2, (h - ih) / 2 + 40, iw, ih); g.restore();
    const gut = g.createLinearGradient(w / 2 - 170, 0, w / 2 + 170, 0);
    gut.addColorStop(0, "rgba(90,60,30,0)"); gut.addColorStop(0.5, "rgba(90,60,30,.28)"); gut.addColorStop(1, "rgba(90,60,30,0)");
    g.fillStyle = gut; g.fillRect(w / 2 - 170, 0, 340, h);
    const v = g.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.62);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(110,80,40,.18)"); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(180,140,70,.5)"; g.lineWidth = 2.5;
    g.strokeRect(60, 60, w / 2 - 130, h - 120); g.strokeRect(w / 2 + 70, 60, w / 2 - 130, h - 120);
  }, false);
}
function edgeTex() {
  return canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = "#e9dec4"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(120,95,60,${0.1 + Math.random() * 0.14})`; g.fillRect(0, y, w, 1); }
  }, false);
}

/* ---------- sprites and painted cut-outs ---------- */
function softTex(inner, outer) {
  return canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
}
function ringTex() {
  return canvasTex(512, 512, (g, w) => {
    const c = w / 2;
    const r = g.createRadialGradient(c, c, w * 0.18, c, c, w * 0.5);
    r.addColorStop(0, "rgba(255,226,160,0)"); r.addColorStop(0.55, "rgba(255,232,170,.55)"); r.addColorStop(0.7, "rgba(255,244,210,.95)");
    r.addColorStop(0.82, "rgba(255,214,140,.35)"); r.addColorStop(1, "rgba(255,200,120,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, w);
    g.strokeStyle = "rgba(255,240,200,.8)"; g.lineWidth = 2;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; g.beginPath(); g.moveTo(c + Math.cos(a) * w * 0.3, c + Math.sin(a) * w * 0.3); g.lineTo(c + Math.cos(a) * w * 0.36, c + Math.sin(a) * w * 0.36); g.stroke(); }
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

/* ---------- the world ---------- */
export async function buildWorld({ places, lang = "ar", reduced = false, base = "" }) {
  const root = new THREE.Group();
  const [skyImg, fgImg, islandImg, gltf] = await Promise.all([
    loadImg(ART + "sky.webp"), loadImg(ART + "foreground.webp"), loadImg(ART + "island.webp"),
    new GLTFLoader().loadAsync(base + "assets/book.glb")
  ]);

  /* light that travels with the world, wherever the card is */
  root.add(new THREE.AmbientLight(0xfff3e0, 1.25));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.5); sun.position.set(-0.5, 1.2, 0.9);
  sun.target.position.set(0, 0, 0); root.add(sun, sun.target);

  /* ----- an occluder at the card's surface: whatever is below it stays hidden, so the book rises out of the card ----- */
  const occluder = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }));
  occluder.rotation.x = -Math.PI / 2; occluder.position.y = -0.003; occluder.renderOrder = -1; root.add(occluder);

  // the ring of light that opens on the card first
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; root.add(ring);

  /* ----- the book, from Blender ----- */
  const book = gltf.scene; root.add(book);
  const leather = new THREE.MeshStandardMaterial({ map: leatherTex(false), roughness: 0.72, metalness: 0.05 });
  const coverFront = new THREE.MeshStandardMaterial({ map: leatherTex(true), roughness: 0.6, metalness: 0.12 });
  const paper = new THREE.MeshStandardMaterial({ map: spreadTex(islandImg), roughness: 0.95 });
  const edge = new THREE.MeshStandardMaterial({ map: edgeTex(), roughness: 1 });
  const MATS = { leather, cover_front: coverFront, paper_top: paper, paper_edge: edge };
  book.traverse((o) => { if (o.isMesh) { const n = o.material.name; o.material = MATS[n] || leather; } });
  const leaf = book.getObjectByName("leaf"), spine = book.getObjectByName("spine");
  const HALF = 0.45, PAGE_TOP = 0.032;

  // warm light that spills out of the pages as the book opens
  const spill = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,226,160,.9)", "rgba(255,210,140,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  spill.scale.set(0.9, 0.45, 1); spill.position.set(0, PAGE_TOP + 0.08, 0); root.add(spill);

  /* ----- everything that rises from the open pages ----- */
  const stage = new THREE.Group(); stage.position.y = PAGE_TOP; root.add(stage);
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  const pops = [];
  function popup(mesh, { x = 0, z = 0, tilt = -0.18, at = 0, dur = 1.1 }) {
    const hinge = new THREE.Group(); hinge.position.set(x, 0, z); hinge.rotation.x = -Math.PI / 2; hinge.add(mesh); stage.add(hinge);
    pops.push({ hinge, tilt, at, dur }); return hinge;
  }
  const plane = (w, h, map, extra = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, ...extra }));
    m.position.y = h / 2; return m;
  };

  const T0 = 1.3; // the pop-ups start after the book has risen and opened
  const sky = plane(0.98, 0.5, softCrop(skyImg, 0, 0, 1680, 857, [0.22, 0.22, 0.3, 0.06], 1024), { depthWrite: false, alphaTest: 0 });
  popup(sky, { z: -0.25, tilt: -0.08, at: T0 + 2.1 });
  const islets = plane(0.13, 0.117, tex(ART + "islets.webp")); islets.position.y += 0.2;
  popup(islets, { x: 0.37, z: -0.17, tilt: -0.12, at: T0 + 3.0 });

  const IW = 0.76, IH = IW * 755 / 1182;
  const islandFloat = new THREE.Group();
  const island = plane(IW, IH, tex(ART + "island.webp")); islandFloat.add(island);
  popup(islandFloat, { z: -0.05, tilt: -0.24, at: T0 + 2.5, dur: 1.4 });

  const balloon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(ART + "balloon.webp"), transparent: true, depthWrite: false, opacity: 0 }));
  balloon.scale.set(0.035, 0.035 * 1.6, 1); stage.add(balloon);

  function fgCut(u0, u1, w, fade) {
    const sx = u0 * 1680, sw = (u1 - u0) * 1680, sy = 888 * 0.38, sh = 888 * 0.62;
    return plane(w, w * sh / sw, softCrop(fgImg, sx, sy, sw, sh, fade, 512), { alphaTest: 0.01 });
  }
  popup(fgCut(0, 0.3, 0.3, [0, 0.3, 0, 0.08]), { x: -0.33, z: 0.19, tilt: -0.1, at: T0 + 2.9 });
  popup(fgCut(0.74, 1, 0.26, [0.3, 0, 0, 0.08]), { x: 0.35, z: 0.2, tilt: -0.1, at: T0 + 3.1 });

  // a few blossoms opening at the foot of the trees and the island
  const pinkTex = blossomTex("#F7C3D5", "#E98AAE"), ivoryTex = blossomTex("#FFF8E8", "#F1DDB0");
  const spots = [[-0.4, 0.2], [-0.34, 0.24], [-0.27, 0.21], [-0.22, 0.25], [0.24, 0.24], [0.3, 0.21], [0.38, 0.25], [0.42, 0.2], [-0.3, -0.02], [0.3, -0.03]];
  const blossoms = spots.map(([x, z], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 3 ? pinkTex : ivoryTex, transparent: true, depthWrite: false }));
    s.position.set(x, 0.012, z); s.scale.setScalar(0.0001); s.userData = { size: 0.022 + (i % 4) * 0.004, d: (i % 5) * 0.16 };
    stage.add(s); return s;
  });

  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(11 + i * 17), transparent: true, depthWrite: false, opacity: 0 }));
    const w = 0.12 + rnd() * 0.14; s.scale.set(w, w * 0.62, 1);
    s.position.set(-0.45 + rnd() * 0.9, 0.05 + rnd() * 0.1, -0.24 + rnd() * 0.2);
    s.userData = { v: 0.004 + rnd() * 0.008, o: 0.55 + rnd() * 0.35 };
    stage.add(s); clouds.push(s);
  }

  const N = 220, dust = new Float32Array(N * 3), speeds = new Float32Array(N);
  for (let i = 0; i < N; i++) { dust[i * 3] = (rnd() - 0.5) * 0.9; dust[i * 3 + 1] = rnd() * 0.5; dust[i * 3 + 2] = (rnd() - 0.5) * 0.5; speeds[i] = 0.01 + rnd() * 0.02; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dm = new THREE.PointsMaterial({ map: softTex("rgba(255,236,180,1)", "rgba(255,220,150,0)"), size: 0.012, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  stage.add(new THREE.Points(dg, dm));

  /* ----- the five places ----- */
  const glowTex = softTex("rgba(255,230,160,1)", "rgba(255,210,120,0)");
  const pickables = [], markers = [];
  places.forEach((pl, i) => {
    const u = (pl.pos[0] - 467) / 1182, v = (pl.pos[1] - 39) / 755;
    const g = new THREE.Group(); g.position.set((u - 0.5) * IW, (0.5 - v) * IH, 0.004);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(0.06); g.add(halo);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })));
    const lb = labelTex(pl.name, pl.sub);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: lb.t, transparent: true, depthWrite: false, depthTest: false }));
    const lh = 0.034; label.scale.set(lh * lb.aspect, lh, 1); label.position.set(0, 0.04, 0.004); label.center.set(0.5, 0); label.renderOrder = 10; g.add(label);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.016, 0.24, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 0.12; g.add(beam);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { place: pl.id }; g.add(hit); pickables.push(hit);
    g.scale.setScalar(0.0001); island.add(g);
    markers.push({ id: pl.id, g, halo, label, beam, i });
  });

  /* ----- the gateway's objects, centred in front of the island: portal, crystal, letter, lantern ----- */
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD_LIGHT, emissive: GOLD, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.8 });
  const gate = new THREE.Group(); gate.position.set(0, 0, 0.12); stage.add(gate);
  const objs = [];
  function addObj(id, mesh, x, z, lift, name) {
    const g = new THREE.Group(); g.position.set(x, lift, z); g.add(mesh);
    const lb = labelTex(name); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lb.t, transparent: true, depthWrite: false }));
    const lh = 0.02; s.scale.set(lh * lb.aspect, lh, 1); s.center.set(0.5, 1); s.position.y = -0.03; g.add(s);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData = { social: id }; g.add(hit); pickables.push(hit);
    g.scale.setScalar(0.0001); gate.add(g); objs.push({ id, g, base: lift });
  }
  const portal = new THREE.Group();
  portal.add(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0035, 12, 48), goldMat));
  const swirl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 48), new THREE.MeshBasicMaterial({
    map: canvasTex(256, 256, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); r.addColorStop(0, "#fffbe8"); r.addColorStop(0.35, "#7fb6e6"); r.addColorStop(1, "#1d4f8a");
      g.fillStyle = r; g.fillRect(0, 0, w, w); g.strokeStyle = "rgba(255,240,200,.55)"; g.lineWidth = 5;
      for (let k = 0; k < 6; k++) { g.beginPath(); for (let a = 0; a < 9; a += 0.1) { const rr = a * 13; g.lineTo(w / 2 + Math.cos(a + k) * rr, w / 2 + Math.sin(a + k) * rr); } g.stroke(); }
    }), transparent: true, opacity: 0.92, side: THREE.DoubleSide }));
  portal.add(swirl);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), new THREE.MeshStandardMaterial({ color: 0xbfe6dc, emissive: 0x2f6b5c, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.3, flatShading: true, transparent: true, opacity: 0.92 }));
  crystal.scale.y = 1.5;
  const letter = new THREE.Group();
  letter.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.034, 0.002), new THREE.MeshStandardMaterial({ map: canvasTex(256, 174, (g, w, h) => {
    g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d9c9a4"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.58); g.lineTo(w, 0); g.stroke();
    g.strokeStyle = "#C9A45C"; g.strokeRect(6, 6, w - 12, h - 12);
  }), roughness: 0.9 })));
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.002, 20), new THREE.MeshStandardMaterial({ color: 0x8e2b3a, roughness: 0.5, metalness: 0.2 }));
  seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.002, 0.002); letter.add(seal);
  const lantern = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.026, 6), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc35a, emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.012, 6), goldMat); cap.position.y = 0.019;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 6), goldMat); foot.position.y = -0.015;
  const lglow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); lglow.scale.setScalar(0.07);
  lantern.add(glass, cap, foot, lglow);
  // symmetric about the spine, in reading order (right to left in Arabic)
  const order = lang === "ar" ? [0.135, 0.045, -0.045, -0.135] : [-0.135, -0.045, 0.045, 0.135];
  addObj("linkedin", portal, order[0], 0, 0.05, "LinkedIn");
  addObj("github", crystal, order[1], 0, 0.05, "GitHub");
  addObj("email", letter, order[2], 0, 0.045, lang === "ar" ? "البريد" : "Email");
  addObj("whatsapp", lantern, order[3], 0, 0.04, lang === "ar" ? "واتساب" : "WhatsApp");

  /* ----- timeline ----- */
  let t0 = null, selected = null;
  const END = 8;
  function play(now) { t0 = now; }
  function select(id) { selected = id; }
  const spineScale = spine ? spine.scale.x : 1;

  function update(now) {
    const t = t0 === null ? 0 : reduced ? END + 1 : now - t0;

    // 1. a ring of light opens on the card; 2. the closed book rises out of it, turning to face you
    const ringIn = ease.out(phase(t, 0, 0.8)), ringOut = phase(t, 1.9, 2.8);
    ring.material.opacity = ringIn * (1 - ringOut) * 0.95;
    ring.scale.set(0.2 + 0.85 * ringIn, 0.2 + 0.6 * ringIn, 1); ring.rotation.z = now * 0.3;
    const rise = ease.out(phase(t, 0.45, 1.9));
    book.position.y = -0.085 * (1 - rise) + Math.sin(phase(t, 1.6, 2.2) * Math.PI) * 0.01;
    book.rotation.y = 0.5 * (1 - rise);
    occluder.visible = t < 2.2;

    // 3. the cover swings open over the spine (a right-to-left book)
    const open = ease.io(phase(t, 2.1, 3.5));
    leaf.rotation.z = Math.PI * (1 - open);
    book.position.x = (1 - open) * (HALF / 2 + 0.006);
    if (spine) spine.scale.x = spineScale * (1 - open * 0.98);
    spill.material.opacity = 0.5 * Math.sin(phase(t, 2.6, 5) * Math.PI);

    // 4. the world stands up from the pages
    pops.forEach((p) => { const k = ease.back(phase(t, p.at, p.at + p.dur)); p.hinge.rotation.x = -Math.PI / 2 + (Math.PI / 2 + p.tilt) * k; p.hinge.visible = k > 0.001; });
    islandFloat.position.y = ease.io(phase(t, T0 + 3.6, T0 + 5)) * 0.05 + Math.sin(now * 0.8) * 0.004 * phase(t, T0 + 5, T0 + 6);
    blossoms.forEach((b, i) => {
      const k = ease.back(phase(t, T0 + 3.4 + b.userData.d * 1.4, T0 + 4.1 + b.userData.d * 1.4));
      b.scale.setScalar(Math.max(0.0001, b.userData.size * k * (1 + Math.sin(now * 1.3 + i) * 0.04)));
      b.material.rotation = Math.sin(now * 0.5 + i) * 0.2;
    });

    const air = ease.out(phase(t, T0 + 3, T0 + 5));
    clouds.forEach((c) => { c.material.opacity = c.userData.o * air; c.position.x += c.userData.v * 0.016; if (c.position.x > 0.55) c.position.x = -0.55; });
    dm.opacity = 0.85 * Math.max(air, 0.6 * ringIn * (1 - ringOut));
    const pos = dg.attributes.position;
    for (let i = 0; i < N; i++) { let y = pos.array[i * 3 + 1] + speeds[i] * 0.016; if (y > 0.55) y = 0; pos.array[i * 3 + 1] = y; }
    pos.needsUpdate = true;
    balloon.material.opacity = air; balloon.position.set(-0.25 + Math.sin(now * 0.12) * 0.08, 0.36 + Math.sin(now * 0.5) * 0.01, -0.12);

    // 5. the places, then the contact objects
    markers.forEach((m) => {
      const k = ease.back(phase(t, T0 + 4.6 + m.i * 0.18, T0 + 5.2 + m.i * 0.18));
      const on = selected === m.id, dim = selected && !on;
      m.g.scale.setScalar(Math.max(0.0001, k * (on ? 1.25 : 1)));
      m.halo.material.opacity = (dim ? 0.35 : 0.8) + Math.sin(now * 2.4 + m.i) * 0.2;
      m.label.material.opacity = dim ? 0.55 : 1;
      m.beam.material.opacity += ((on ? 0.28 : 0) - m.beam.material.opacity) * 0.1;
    });
    objs.forEach((o, i) => {
      const k = ease.back(phase(t, T0 + 5.1 + i * 0.15, T0 + 5.7 + i * 0.15));
      o.g.scale.setScalar(Math.max(0.0001, k * (selected === o.id ? 1.2 : 1)));
      o.g.position.y = o.base + Math.sin(now * 1.4 + i * 1.7) * 0.004;
    });
    swirl.rotation.z -= 0.02; crystal.rotation.y += 0.012; letter.rotation.z = Math.sin(now * 1.1) * 0.12;
  }

  function placeWorld(id) { const m = markers.find((x) => x.id === id); const v = new THREE.Vector3(); (m ? m.g : gate).getWorldPosition(v); return v; }

  return { root, update, play, select, pickables, placeWorld };
}
