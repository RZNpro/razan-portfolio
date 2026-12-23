/* The compass: once the island has scrolled away, a brass compass keeps the world with you.
   Its needle points at the building of the section you are reading ("You are at: the Observatory").
   One tap and the compass itself grows into a compass rose with the six places on its ring;
   a tap on its face, X, Escape or a tap outside shrinks it back. Picking a place takes you to its section. */
(function () {
  const A = window.App, C = window.CONTENT; if (!A || !C || !window.RWArt) return;
  const t = (o) => A.t(o), esc = A.esc, ic = A.icon, ar = () => A.lang === "ar";
  const ORDER = ["about", "projects", "experience", "achievements", "library", "contact"];
  const zone = (id) => C.zones.find((z) => z.id === id);
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CX = 1070, CY = 350; // the island's middle in the painting

  // each place keeps its real side of the island, spread evenly round the ring so no two names collide
  const BEAR = {};
  ORDER.filter(zone).map((id) => { const p = zone(id).pos; return [id, Math.atan2(p[0] - CX, -(p[1] - CY))]; })
    .sort((a, b) => a[1] - b[1]).forEach(([id], k) => { BEAR[id] = -150 + k * 60; });
  const at = (deg, r) => { const a = deg * Math.PI / 180; return `left:${(50 + Math.sin(a) * r).toFixed(2)}%;top:${(50 - Math.cos(a) * r).toFixed(2)}%`; };

  let cur = null, open = false, box = null, heroGone = false, aim = null;

  function build() {
    if (!box) { box = document.createElement("nav"); box.className = "compass"; document.body.appendChild(box); bind(); }
    box.setAttribute("aria-label", ar() ? "البوصلة" : "Compass");
    box.classList.toggle("open", open);
    const z = zone(cur || "about");
    box.innerHTML = `
      <span class="cp-tag" aria-hidden="true"><small>${ar() ? "أنت في" : "You are at"}</small><b>${esc(t(z.place))}</b></span>
      <div class="cp-dial">
        <span class="cp-face"></span><span class="cp-band"></span><span class="cp-bezel"></span>
        <span class="cp-n" aria-hidden="true">${ar() ? "ش" : "N"}</span>
        ${ORDER.filter(zone).map((id) => `<span class="cp-tick" data-id="${id}" style="${at(BEAR[id], 33)}"></span>`).join("")}
        <span class="cp-needle" aria-hidden="true"><span class="cp-sway"><i class="cp-a"></i><i class="cp-b"></i></span></span>
        <button type="button" class="cp-btn" aria-expanded="${open}" aria-controls="cp-ring"></button>
        <div class="cp-ring" id="cp-ring" role="group" aria-label="${ar() ? "إلى أين؟" : "Where to?"}"${open ? "" : " inert"}>
          ${ORDER.filter(zone).map((id) => { const p = zone(id);
            return `<button type="button" class="cp-pl" data-go="${id}" style="${at(BEAR[id], 35)}">
              <span class="cp-win" aria-hidden="true">${RWArt.paint(p.pos, .3)}</span><b>${esc(t(p.place))}</b>
              <span class="vh">— ${esc(t(p.section))}</span></button>`; }).join("")}
          <button type="button" class="cp-x" aria-label="${ar() ? "إغلاق البوصلة" : "Close the compass"}">${ic("close")}</button>
        </div>
      </div>`;
    aim = null; sync(); show();
  }
  // needle, lit tick, "here" place, labels: everything that follows the section being read
  function sync() {
    if (!box || !cur) return;
    const z = zone(cur);
    box.querySelector(".cp-tag b").textContent = t(z.place);
    box.querySelector(".cp-btn").setAttribute("aria-label", ar() ? `أنت في ${t(z.place)} — ${t(z.section)}. افتح البوصلة` : `You are at ${t(z.place)} — ${t(z.section)}. Open the compass`);
    box.querySelectorAll(".cp-tick").forEach((e) => e.classList.toggle("here", e.dataset.id === cur));
    box.querySelectorAll(".cp-pl").forEach((e) => { const h = e.dataset.go === cur; e.classList.toggle("here", h); h ? e.setAttribute("aria-current", "location") : e.removeAttribute("aria-current"); });
    point(cur);
  }
  // the needle takes the shortest way round, then settles with a small overshoot
  function point(id) {
    if (!box || BEAR[id] == null) return;
    let d = BEAR[id];
    if (aim != null) { while (d - aim > 180) d -= 360; while (d - aim < -180) d += 360; }
    aim = d; box.querySelector(".cp-needle").style.transform = `rotate(${d}deg)`;
  }
  // phones: the dial steps aside while you read downwards and comes back when you scroll up
  let lastY = scrollY;
  addEventListener("scroll", () => { const y = scrollY; if (box && !open && innerWidth <= 860 && Math.abs(y - lastY) > 6) box.classList.toggle("away", y > lastY); lastY = y; }, { passive: true });
  function show() { if (box) box.classList.toggle("on", heroGone && !!cur); if (!(heroGone && cur) && open) setOpen(false); }
  function setOpen(v, focusBtn) {
    open = v; if (!box) return;
    const ring = box.querySelector(".cp-ring"), b = box.querySelector(".cp-btn");
    box.classList.toggle("open", v); b.setAttribute("aria-expanded", String(v)); ring.inert = !v;
    if (v) setTimeout(() => { if (open) (ring.querySelector(".cp-pl.here") || ring.querySelector(".cp-pl")).focus({ preventScroll: true }); }, reduce() ? 0 : 200);
    else { point(cur); if (focusBtn) b.focus({ preventScroll: true }); }
  }
  function go(id) {
    setOpen(false);
    const s = document.getElementById(id); if (!s) return;
    s.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
    const h = s.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); setTimeout(() => h.focus({ preventScroll: true }), reduce() ? 0 : 500); }
  }
  function bind() {
    box.addEventListener("click", (e) => {
      if (e.target.closest(".cp-btn, .cp-tag")) return setOpen(!open, false);
      if (e.target.closest(".cp-x")) return setOpen(false, true);
      const g = e.target.closest("[data-go]"); if (g) return go(g.dataset.go);
      if (open && e.target.closest(".cp-dial")) setOpen(false, true); // a tap on the face itself closes
    });
    // pointing at a place swings the needle to it before you choose
    const look = (e) => { const g = e.target.closest(".cp-pl"); if (open && g) point(g.dataset.go); };
    box.addEventListener("pointerover", look); box.addEventListener("focusin", look);
    box.addEventListener("pointerleave", () => { if (open) point(cur); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && open) setOpen(false, true); });
    document.addEventListener("click", (e) => { if (open && !e.target.closest(".compass")) setOpen(false); });
  }

  // which section is being read: the one crossing the middle of the screen
  function watch() {
    const hero = document.getElementById("hero");
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting; show(); }, { rootMargin: "0px 0px -40% 0px" }).observe(hero);
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting || e.target.id === cur) return;
      cur = e.target.id; sync(); show();
    }), { rootMargin: "-45% 0px -50% 0px" });
    ORDER.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  const orig = A.render; A.render = function () { orig.apply(this, arguments); build(); };
  build(); watch();
})();
