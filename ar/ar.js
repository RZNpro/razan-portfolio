/* The AR storybook page: starts the camera and tracks the card (MindAR), or shows the same world
   without a camera; turns taps on the world's places into panels filled from the site's content.js. */
import * as THREE from "three";
import { buildWorld } from "./world.js?v=2";

const C = window.CONTENT;
const qs = new URLSearchParams(location.search);
let lang = qs.get("lang") || localStorage.getItem("rz-lang") || "ar";
if (lang !== "ar" && lang !== "en") lang = "ar";
const t = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.ar ?? "");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

const UI = {
  title: { ar: "افتح الكتاب", en: "Open the book" },
  lead: { ar: "وجّه كاميرتك نحو وجه بطاقتي، وسيفتح كتاب صغير يرتفع منه عالمي.", en: "Point your camera at the front of my card, and a small book opens with my world rising from it." },
  startAr: { ar: "افتح الكاميرا", en: "Open the camera" },
  startView: { ar: "شاهده بدون كاميرا", en: "View it without a camera" },
  camNote: { ar: "نطلب الكاميرا لنتعرف على البطاقة فقط. لا يُسجَّل أو يُرسل أي شيء.", en: "The camera is used only to recognise the card. Nothing is recorded or sent." },
  scanHint: { ar: "وجّه الكاميرا نحو وجه البطاقة، الجهة التي عليها الباركود", en: "Point the camera at the front of the card, the side with the QR code" },
  loading: { ar: "نجهّز العالم…", en: "Preparing the world…" },
  camTitle: { ar: "ما قدرنا نفتح الكاميرا", en: "We couldn't open the camera" },
  camWhy: { ar: "اسمح للمتصفح باستخدام الكاميرا ثم حاول مرة ثانية.", en: "Allow the browser to use the camera, then try again." },
  camNone: { ar: "هذا المتصفح لا يدعم الكاميرا هنا. جرّب Safari على آيفون أو Chrome على أندرويد، أو شاهد العالم بدون كاميرا.", en: "This browser can't use the camera here. Try Safari on iPhone or Chrome on Android, or view the world without a camera." },
  camIos: { ar: "آيفون: الإعدادات ← Safari ← الكاميرا ← اسمح.", en: "iPhone: Settings → Safari → Camera → Allow." },
  camAndroid: { ar: "أندرويد: اضغط رمز القفل بجانب الرابط ← الأذونات ← الكاميرا ← اسمح.", en: "Android: tap the lock icon next to the address → Permissions → Camera → Allow." },
  camApp: { ar: "إذا فتحت الرابط داخل تطبيق (مثل إنستقرام)، افتحه في Safari أو Chrome.", en: "If the link opened inside an app (like Instagram), open it in Safari or Chrome." },
  retry: { ar: "حاول مرة ثانية", en: "Try again" },
  exit: { ar: "خروج", en: "Exit" },
  backSite: { ar: "إلى الموقع", en: "To the site" },
  cardAlt: { ar: "وجه بطاقة رزان العوض", en: "The front of Razan Al-Awadh's card" },
  hintView: { ar: "اسحب لتدور حول العالم · اضغط على أي مكان", en: "Drag to turn the world · tap any place" },
  hintAr: { ar: "اضغط على أي مكان في العالم", en: "Tap any place in the world" },
  close: { ar: "إغلاق", en: "Close" },
  open: { ar: "افتح", en: "Open" },
  placesLabel: { ar: "أماكن العالم", en: "Places in the world" }
};

/* the five places, set on the buildings of the map's own painting (scene px) */
const zonePos = (id, fb) => (C.zones.find((z) => z.id === id) || {}).pos || fb;
const PLACES = [
  { id: "library", pos: zonePos("library", [1432, 300]), name: { ar: "المكتبة", en: "The Library" }, sub: { ar: "معرفتي ومهاراتي", en: "Knowledge & skills" } },
  { id: "city", pos: zonePos("achievements", [1300, 190]), name: { ar: "المدينة", en: "The City" }, sub: { ar: "مشاريعي وإنجازاتي", en: "Projects & achievements" } },
  { id: "forest", pos: [700, 262], name: { ar: "الغابة", en: "The Forest" }, sub: { ar: "أفكاري وتجاربي", en: "Ideas & experiments" } },
  { id: "river", pos: [1120, 300], name: { ar: "النهر", en: "The River" }, sub: { ar: "رحلتي", en: "My journey" } },
  { id: "gateway", pos: zonePos("contact", [1412, 512]), name: { ar: "البوابة", en: "The Gateway" }, sub: { ar: "تواصل معي", en: "Connect" } }
];

const P = C.person;
const SITE = "../";
const SOCIAL = {
  linkedin: { name: "LinkedIn", href: P.linkedin, sub: "linkedin.com/in/razan-alawadh" },
  github: { name: "GitHub", href: P.github, sub: "github.com/RZNpro" },
  email: { name: { ar: "البريد", en: "Email" }, href: "mailto:" + P.email, sub: P.email },
  whatsapp: { name: { ar: "واتساب", en: "WhatsApp" }, href: "https://wa.me/" + P.phone.replace(/\D/g, ""), sub: P.phone },
  cv: { name: { ar: "السيرة الذاتية", en: "CV" }, href: SITE + "cv.html", sub: "cv.html" }
};

/* ---------- static text and language ---------- */
function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = t(UI[e.dataset.t])));
  document.querySelectorAll("[data-alt]").forEach((e) => (e.alt = t(UI[e.dataset.alt])));
  $("lang").textContent = lang === "ar" ? "EN" : "ع";
  $("places").setAttribute("aria-label", t(UI.placesLabel));
  $("panel-close").setAttribute("aria-label", t(UI.close));
  document.title = lang === "ar" ? "عالم رزان — كتاب يفتح من بطاقتي" : "Razan's world — a book that opens from my card";
}
applyLang();
$("lang").onclick = () => {
  lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("rz-lang", lang);
  if (!mode) return applyLang();
  const u = new URL(location.href); u.searchParams.set("lang", lang); if (mode === "view") u.searchParams.set("mode", "view"); location.href = u.toString();
};

/* ---------- panels ---------- */
const row = (title, sub, extra = "") => `<li><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>${extra}</li>`;
const linkRow = (href, title, sub) => `<li style="padding:0;background:none"><a href="${esc(href)}" target="_blank" rel="noopener noreferrer" style="flex:1"><span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="go" aria-hidden="true">${lang === "ar" ? "↖" : "↗"}</span></a></li>`;
const projLink = (p) => linkRow(SITE + "project.html?p=" + p.slug, t(p.title), t(p.kicker));
const head = (pl) => `<h2 id="panel-title">${esc(t(pl.name))}</h2><p class="kick">${esc(t(pl.sub))}</p>`;

const RENDER = {
  library(pl) {
    const L = C.library;
    return head(pl) +
      `<h3>${lang === "ar" ? "التعليم" : "Education"}</h3><ul class="list">${L.education.map((e) => row(t(e.t), t(e.o), e.y ? `<span class="yr">${esc(e.y)}</span>` : "")).join("")}</ul>` +
      `<h3>${lang === "ar" ? "الشهادات" : "Certifications"}</h3><ul class="list">${L.certifications.map((e) => row(t(e.t), t(e.o))).join("")}</ul>` +
      `<h3>${lang === "ar" ? "المهارات" : "Skills"}</h3><ul class="list">${L.skills.map((s) => row(t(s.g), (s.items[lang] || s.items.ar).join(" · "))).join("")}</ul>` +
      `<h3>${lang === "ar" ? "اللغات" : "Languages"}</h3><ul class="chips">${L.languages.map((l) => `<li>${esc(t(l.l))} · ${esc(t(l.v))}</li>`).join("")}</ul>`;
  },
  city(pl) {
    const main = C.projects.filter((p) => p.featured || p.cat === "product");
    return head(pl) +
      `<h3>${lang === "ar" ? "المشاريع" : "Projects"}</h3><ul class="list">${main.map(projLink).join("")}</ul>` +
      `<h3>${lang === "ar" ? "الإنجازات" : "Achievements"}</h3><ul class="list">${C.achievements.map((a) => a.project ? linkRow(SITE + "project.html?p=" + a.project, t(a.title), t(a.org) + (a.year ? " · " + a.year : "")) : row(t(a.title), t(a.org) + (a.year ? " · " + a.year : ""))).join("")}</ul>`;
  },
  forest(pl) {
    const exp = C.projects.filter((p) => !(p.featured || p.cat === "product"));
    return head(pl) +
      `<h3>${esc(t(C.about.approachTitle))}</h3><ol class="path">${(C.about.approach[lang] || C.about.approach.ar).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` +
      `<h3>${lang === "ar" ? "تجارب وأفكار" : "Experiments & ideas"}</h3><ul class="list">${exp.map((p) => linkRow(SITE + "project.html?p=" + p.slug, t(p.title), t(C.categories[p.cat]))).join("")}</ul>`;
  },
  river(pl) {
    return head(pl) +
      `<p>${esc(t(C.about.now))}</p>` +
      `<h3>${lang === "ar" ? "محطات الرحلة" : "Along the way"}</h3><ul class="list">${C.experience.map((e) => row(t(e.role), t(e.org), e.date ? `<span class="yr" dir="ltr">${esc(e.date)}</span>` : "")).join("")}</ul>` +
      `<h3>${esc(t(C.about.seekingTitle))}</h3><p>${esc(t(C.about.seeking).trim())}</p>`;
  },
  gateway(pl, focus) {
    const a = (k, cls = "") => { const s = SOCIAL[k]; return `<a class="${cls}${focus === k ? " focus" : ""}" href="${esc(s.href)}" ${s.href.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>${esc(t(s.name))}<small>${esc(s.sub)}</small></a>`; };
    return head(pl) +
      `<div class="links">${a("linkedin")}${a("github")}${a("email")}${a("whatsapp")}${a("cv")}<a href="${SITE}" target="_blank" rel="noopener">${lang === "ar" ? "الموقع" : "Website"}<small>rznpro.github.io/razan-portfolio</small></a></div>`;
  }
};

let world = null, mode = null, current = null;
function openPlace(id, focus) {
  const pl = PLACES.find((p) => p.id === id); if (!pl) return;
  current = id; world?.select(id); flyTo?.(id);
  $("panel-body").innerHTML = RENDER[id](pl, focus); $("panel").hidden = false; $("panel-body").scrollTop = 0;
  document.querySelectorAll("#places button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
  $("chip").hidden = true;
}
function closePanel() {
  current = null; world?.select(null); flyTo?.(null); $("panel").hidden = true;
  document.querySelectorAll("#places button").forEach((b) => b.setAttribute("aria-pressed", "false"));
}
$("panel-close").onclick = closePanel;
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (!$("chip").hidden) $("chip").hidden = true; else closePanel(); } });

// tapping a gateway object (portal, crystal, letter, lantern) offers its link
function offerSocial(id) {
  const s = SOCIAL[id]; world?.select(id);
  const chip = $("chip");
  chip.innerHTML = `<a href="${esc(s.href)}" ${s.href.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener noreferrer"'}>${esc(t(UI.open))} ${esc(t(s.name))} ${lang === "ar" ? "↖" : "↗"}</a><button type="button" aria-label="${esc(t(UI.close))}">×</button>`;
  chip.hidden = false; chip.querySelector("a").focus();
  chip.querySelector("button").onclick = () => { chip.hidden = true; world?.select(current); };
  chip.querySelector("a").addEventListener("click", () => setTimeout(() => (chip.hidden = true), 300));
}

function buildPlacesNav() {
  const nav = $("places");
  nav.innerHTML = PLACES.map((p) => `<button type="button" data-id="${p.id}" aria-pressed="false">${esc(t(p.name))}<small>${esc(t(p.sub))}</small></button>`).join("");
  nav.querySelectorAll("button").forEach((b) => (b.onclick = () => (current === b.dataset.id ? closePanel() : openPlace(b.dataset.id))));
}

/* taps on the 3D scene */
function bindPicking(el, camera) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
  el.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || !world) return;
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(world.pickables, false)[0];
    if (!hit) return;
    const d = hit.object.userData;
    if (d.place) openPlace(d.place); else if (d.social) offerSocial(d.social);
  });
}

async function fontsReady() {
  try { await Promise.race([Promise.all(["700 40px 'Aref Ruqaa'", "700 40px 'IBM Plex Sans Arabic'", "600 20px 'IBM Plex Sans Arabic'", "700 20px Manrope"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fall back to system fonts */ }
}
let mindarP = null, worldP = null;
const loadMindar = () => (mindarP ||= import("./vendor/mindar-image-three.prod.js"));
function takeWorld() { const p = worldP || makeWorld(); worldP = null; return p; }
function prepare() {
  worldP ||= makeWorld();
  if (matchMedia("(pointer: coarse)").matches) { loadMindar(); fetch("assets/targets.mind").catch(() => {}); }
}
async function makeWorld() {
  await fontsReady();
  return buildWorld({ places: PLACES.map((p) => ({ id: p.id, pos: p.pos, name: t(p.name), sub: t(p.sub) })), lang, reduced });
}
function showUI(hintKey) {
  $("intro").hidden = true; $("cam-help").hidden = true; $("exit").hidden = false;
  buildPlacesNav(); $("places").hidden = false;
  const h = $("hint"); h.textContent = t(UI[hintKey]); h.hidden = false; setTimeout(() => (h.hidden = true), 6000);
}

/* ---------- mode 1: no camera, the world on the card on a table ---------- */
let flyTo = null, stopView = null;
async function startView() {
  mode = "view"; $("intro").hidden = true; $("cam-help").hidden = true; $("loading").hidden = false;
  const stage = $("stage");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight); renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(innerWidth < innerHeight ? 50 : 36, innerWidth / innerHeight, 0.01, 20);
  world = await takeWorld(); scene.add(world.root);

  // the printed card under the book, and a soft shadow on the table
  const loader = new THREE.TextureLoader();
  const cardTex = loader.load("assets/card-front.jpg"); cardTex.colorSpace = THREE.SRGBColorSpace; cardTex.anisotropy = 8;
  const card = new THREE.Mesh(new THREE.BoxGeometry(1, 0.004, 600 / 1050), [null, null, null, null, null, null].map((_, i) => new THREE.MeshStandardMaterial(i === 2 ? { map: cardTex, roughness: 0.6 } : { color: 0x1a3226 })));
  card.position.y = -0.002; scene.add(card);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const r = g.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, "rgba(0,0,0,.55)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })() }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.006; scene.add(shadow);

  // orbit around the book: drag to turn, pinch or wheel to come closer
  const home = { target: new THREE.Vector3(0, 0.16, 0), r: innerWidth < innerHeight ? 1.6 : 1.55, az: 0, el: 0.62 };
  const cam = { ...home, target: home.target.clone() }, goal = { ...home, target: home.target.clone() };
  // when a place is open, frame it beside the panel (side panel on wide screens, bottom sheet on phones)
  const pan = { x: 0, y: 0 }, panGoal = { x: 0, y: 0 };
  const wide = () => innerWidth >= 900 && innerWidth > innerHeight;
  flyTo = (id) => {
    if (!id) { Object.assign(goal, { r: home.r, el: home.el }); goal.target.copy(home.target); panGoal.x = panGoal.y = 0; return; }
    goal.target.copy(world.placeWorld(id)); goal.el = 0.55;
    if (wide()) { goal.r = home.r * 0.78; panGoal.x = (lang === "ar" ? -1 : 1) * 0.2; panGoal.y = 0; }
    else { goal.r = home.r * 0.66; panGoal.x = 0; panGoal.y = -0.22; }
  };
  const el = renderer.domElement, ptrs = new Map(); let pinch0 = 0, r0 = 0;
  el.addEventListener("pointerdown", (e) => { el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); r0 = goal.r; } });
  el.addEventListener("pointermove", (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    if (ptrs.size === 1) { goal.az -= (e.clientX - p.x) * 0.006; goal.el = Math.max(0.2, Math.min(1.25, goal.el + (e.clientY - p.y) * 0.004)); goal.az = Math.max(-1.1, Math.min(1.1, goal.az)); }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); goal.r = Math.max(0.45, Math.min(2.6, r0 * pinch0 / d)); }
  });
  const up = (e) => ptrs.delete(e.pointerId); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", (e) => { e.preventDefault(); goal.r = Math.max(0.45, Math.min(2.6, goal.r * (e.deltaY > 0 ? 1.08 : 0.93))); }, { passive: false });
  bindPicking(el, camera);

  const onResize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 50 : 36; camera.updateProjectionMatrix(); };
  addEventListener("resize", onResize);

  // the opening shot comes down from above the closed book
  cam.r = home.r * 1.25; cam.el = 1.15; cam.az = -0.5;
  $("loading").hidden = true; showUI("hintView");
  world.play(performance.now() / 1000);
  const k = reduced ? 1 : 0.06;
  renderer.setAnimationLoop(() => {
    const now = performance.now() / 1000;
    cam.r += (goal.r - cam.r) * k; cam.el += (goal.el - cam.el) * k; cam.az += (goal.az - cam.az) * k; cam.target.lerp(goal.target, k);
    pan.x += (panGoal.x - pan.x) * k; pan.y += (panGoal.y - pan.y) * k;
    const right = new THREE.Vector3(Math.cos(cam.az), 0, -Math.sin(cam.az));
    const look = cam.target.clone().addScaledVector(right, pan.x * cam.r * 0.5); look.y += pan.y * cam.r * 0.5;
    camera.position.set(look.x + cam.r * Math.cos(cam.el) * Math.sin(cam.az), look.y + cam.r * Math.sin(cam.el), look.z + cam.r * Math.cos(cam.el) * Math.cos(cam.az));
    camera.lookAt(look);
    world.update(now); renderer.render(scene, camera);
  });
  stopView = () => { renderer.setAnimationLoop(null); removeEventListener("resize", onResize); renderer.dispose(); stage.innerHTML = ""; };
}

/* ---------- mode 2: the camera, tracking the printed card ---------- */
// Gravity from the phone's tilt, in camera coordinates (x right, y up, z toward the viewer), so the world always
// stands upright: on a table it sits on the card; on a wall or a screen it stands on a shelf at the card's foot.
const D2R = Math.PI / 180;
let gravityUp = null;
function onTilt(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = e.beta * D2R, g = e.gamma * D2R;
  let x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g);
  const a = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * D2R;
  const v = new THREE.Vector3(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z).normalize();
  if (!gravityUp) gravityUp = v; else gravityUp.lerp(v, 0.15).normalize();
}
function askTilt() {
  // iOS needs this asked from the tap itself; elsewhere it just works or is absent
  const D = window.DeviceOrientationEvent;
  const p = D && typeof D.requestPermission === "function" ? D.requestPermission().catch(() => "denied") : Promise.resolve(D ? "granted" : "none");
  return p.then((r) => { if (r === "granted") addEventListener("deviceorientation", onTilt); });
}

const _P = new THREE.Vector3(), _Q = new THREE.Quaternion(), _S = new THREE.Vector3();
const _ax = new THREE.Vector3(), _ay = new THREE.Vector3(), _az = new THREE.Vector3();
const _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _Z = new THREE.Vector3(), _M = new THREE.Matrix4(), _T = new THREE.Quaternion();
export function poseFromCard(cardMatrix, up, out) {
  cardMatrix.decompose(_P, _Q, _S);
  const s = _S.x;
  _ax.set(1, 0, 0).applyQuaternion(_Q); _ay.set(0, 1, 0).applyQuaternion(_Q); _az.set(0, 0, 1).applyQuaternion(_Q);
  // without a tilt sensor, the card's own face is "up" (the card is assumed to lie on a table)
  _Y.copy(up && up.dot(_az) > -0.2 ? up : _az);
  _X.copy(_ax).addScaledVector(_Y, -_ax.dot(_Y));
  if (_X.lengthSq() < 0.1) _X.copy(_ay).addScaledVector(_Y, -_ay.dot(_Y)).applyAxisAngle(_Y, -Math.PI / 2);
  _X.normalize(); _Z.crossVectors(_X, _Y).normalize(); _X.crossVectors(_Y, _Z);
  const v = 1 - Math.min(1, Math.abs(_az.dot(_Y)));               // 0 lying flat … 1 standing upright
  const pos = _P.clone().addScaledVector(_Y, -0.2857 * s * v).addScaledVector(_Z, 0.34 * s * v);
  _M.makeBasis(_X, _Y, _Z); const q = new THREE.Quaternion().setFromRotationMatrix(_M);
  q.multiply(_T.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.28 * v)); // tip the pages toward you when the card is upright
  out.compose(pos, q, new THREE.Vector3(s, s, s));
  return v;
}

let mindar = null;
async function startAR() {
  mode = "ar";
  if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) return camFailed("none");
  const tilt = askTilt();
  $("intro").hidden = true; $("loading").hidden = false;
  try { // ask first, so we can tell a refusal apart from a missing camera
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    s.getTracks().forEach((tr) => tr.stop());
  } catch (e) { return camFailed(e && e.name === "NotAllowedError" ? "denied" : "none"); }

  try {
    const [{ MindARThree }, w] = await Promise.all([loadMindar(), takeWorld(), tilt]);
    world = w;
    mindar = new MindARThree({ container: $("stage"), imageTargetSrc: "assets/targets.mind", uiLoading: "no", uiScanning: "no", uiError: "no", filterMinCF: 0.0001, filterBeta: 0.001, warmupTolerance: 3, missTolerance: 8 });
    const { renderer, scene, camera } = mindar;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const anchor = mindar.addAnchor(0);
    world.root.matrixAutoUpdate = false; world.root.visible = false; scene.add(world.root);
    let started = false;
    anchor.onTargetFound = () => { $("scan").hidden = true; if (!started) { started = true; world.play(performance.now() / 1000); showUI("hintAr"); } };
    anchor.onTargetLost = () => { $("scan").hidden = false; };
    await mindar.start();
    $("loading").hidden = true; $("scan").hidden = false; $("exit").hidden = false;
    bindPicking($("stage"), camera);
    renderer.setAnimationLoop(() => {
      world.root.visible = anchor.group.visible;
      if (anchor.group.visible) { poseFromCard(anchor.group.matrix, gravityUp, world.root.matrix); world.root.matrixWorldNeedsUpdate = true; }
      world.update(performance.now() / 1000); renderer.render(scene, camera);
    });
  } catch (e) {
    console.error(e); camFailed("none");
  }
}
function camFailed(kind) {
  $("loading").hidden = true; $("intro").hidden = true; $("scan").hidden = true;
  $("cam-why").textContent = t(kind === "denied" ? UI.camWhy : UI.camNone);
  $("cam-help").hidden = false; $("retry").hidden = kind !== "denied"; mode = null;
}

function exitAll() {
  if (mindar) { try { mindar.renderer.setAnimationLoop(null); mindar.stop(); } catch (e) { /* already stopped */ } mindar = null; $("stage").innerHTML = ""; }
  if (stopView) { stopView(); stopView = null; }
  world = null; flyTo = null; mode = null; closePanel(); prepare();
  ["scan", "places", "hint", "chip", "exit", "loading"].forEach((id) => ($(id).hidden = true)); $("intro").hidden = false;
  const u = new URL(location.href); u.searchParams.delete("mode"); history.replaceState(null, "", u);
}

$("start-ar").onclick = startAR;
$("start-view").onclick = startView;
$("help-view").onclick = startView;
$("retry").onclick = startAR;
$("exit").onclick = exitAll;

// a phone without a camera path, or a desktop, opens on the no-camera view first
const mobile = matchMedia("(pointer: coarse)").matches;
if (!mobile) { $("start-ar").classList.replace("primary", "ghost"); $("start-view").classList.replace("ghost", "primary"); $("start-view").after($("start-ar")); }
if (qs.get("mode") === "view") startView();
else (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(prepare);
