/* The intro (your name with a signature stroke, your roles, your line) and the strip of building cards under it.
   Builds on the hero rendered by home.js. */
(function () {
  const A = window.App, C = window.CONTENT; if (!A) return;
  const t = (o) => A.t(o), esc = A.esc, ic = A.icon, ar = () => A.lang === "ar";
  const PLACES = ["about", "projects", "experience", "achievements", "library", "contact"];
  const pic = (z, zoom) => window.RWArt.paint([z.pos[0], z.pos[1] + 70], zoom);
  const roles = () => C.person.heroRoles || [];

  function hero() {
    const box = document.querySelector(".hero-txt"); if (!box) return;
    const p = C.person, u = C.ui;
    box.innerHTML = `
      <h1 class="rv sm-name sm-sign">${esc(t(p.name))}<svg class="sm-stroke" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M8 26 C 140 6, 260 38, 380 18 S 560 10, 592 22"/></svg></h1>
      <blockquote class="sm-quote rv">${t(p.headline)}</blockquote>
      <p class="intro rv">${esc(t(p.intro))}</p>
      <div class="hr-roles rv" role="group" aria-label="${esc(t(u.roleHint))}">
        ${roles().map((r, i) => `<button type="button" class="hr-role" data-i="${i}" aria-pressed="false" aria-controls="role-pop">${ic(r.icon)}<span>${esc(t(r.label))}</span></button>`).join("")}
      </div>
      <p class="hr-hint rv">${esc(t(u.roleHint))}</p>
      <div class="cta rv"><a class="btn btn-solid lg" href="#projects"><span>${t(u.viewWork)}</span>${ic("arrow", "dir")}</a><a class="btn btn-ghost lg btn-map" href="world.html">${ic("map")}<span>${t(u.explore)}</span>${ic("arrow", "dir")}</a></div>`;
    box.querySelectorAll(".hr-role").forEach((b) => b.addEventListener("click", () => pick(+b.dataset.i)));
    cards();
  }

  /* One card at a time, from the role buttons or from a building on the island.
     Wide screens: the card sits in the painting's corner; it closes with X, Escape, a click outside, or the same button again.
     Phones: a role's card opens under the role buttons; the place card is a fixed part of the page under the island (see placeCard). */
  const narrow = () => innerWidth <= 900;
  let cur = null;                 // { kind: "role", i } | { kind: "place", id }
  let opener = null;              // the button that opened the card, for focus on close
  const zone = (id) => C.zones.find((z) => z.id === id);
  const go = (z) => `${ar() ? "اذهب إلى" : "Go to"} ${t(z.section)}`;

  function light(id) {
    const hs = document.querySelector("#hero-art .hotspots"); if (!hs) return;
    hs.classList.toggle("has-lit", !!id);
    hs.querySelectorAll(".hs").forEach((h) => { const on = h.dataset.zone === id; h.classList.toggle("lit", on); if (h.tagName === "BUTTON") h.setAttribute("aria-expanded", String(on && !narrow())); });
  }
  function pressRoles(i) { document.querySelectorAll(".hr-role").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i))); }

  function roleHTML(r) {
    const pr = C.projects.find((x) => x.slug === r.project); if (!pr) return "";
    const href = `project.html?p=${pr.slug}`;
    return `<button type="button" class="rp-x" aria-label="${ar() ? "إغلاق" : "Close"}">${ic("close")}</button>
      <a class="rp-art" href="${href}" tabindex="-1" aria-hidden="true">${A.visual(pr, 0.8)}</a>
      <div class="rp-body">
        <small>${esc(t(C.ui.roleProof))} · ${esc(t(r.label))}</small>
        <h3><a href="${href}">${esc(t(pr.title))}</a></h3>
        <p>${esc(t(pr.kicker))}</p>
        ${pr.award ? `<p class="rp-award">${ic("medal")}<span>${esc(t(pr.award))}</span></p>` : ""}
        <a class="rp-go" href="${href}">${t(C.ui.caseStudy)} ${ic("arrow", "dir")}</a>
      </div>`;
  }
  function placeHTML(z, x) {
    return `${x ? `<button type="button" class="rp-x" aria-label="${ar() ? "إغلاق" : "Close"}">${ic("close")}</button>` : ""}
      <span class="plc-arch" aria-hidden="true">${pic(z, .9)}</span>
      <div class="plc-txt">
        <small>${esc(t(z.place))}</small>
        <h3>${esc(t(z.section))}</h3>
        <p>${esc(t(z.q))}</p>
        <a class="plc-go" href="#${z.id}">${esc(go(z))} ${ic("arrow", "dir")}</a>
      </div>`;
  }

  // fill the corner card (wide screens) or the card under the role buttons (phones, roles only)
  function openPop(html, cls, focus) {
    const pop = document.getElementById("role-pop"); if (!pop) return;
    const spot = narrow() ? document.querySelector(".hero-in") : document.querySelector(".hero-stage");
    if (spot) { if (narrow()) { if (pop.previousElementSibling !== spot) spot.after(pop); } else if (pop.parentNode !== spot) spot.appendChild(pop); }
    const fill = () => {
      pop.className = "role-pop " + cls; pop.innerHTML = html;
      const x = pop.querySelector(".rp-x"); if (x) x.onclick = () => close(true);
      pop.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => close(false)));
      requestAnimationFrame(() => { pop.classList.add("open"); if (focus) (pop.querySelector(".plc-go, .rp-go") || pop).focus({ preventScroll: true }); });
    };
    // a card already showing steps down first, then the new one rises
    if (pop.classList.contains("open")) { pop.classList.remove("open"); setTimeout(fill, 160); } else fill();
  }

  function pick(i) {
    const r = roles()[i]; if (!r) return;
    if (cur && cur.kind === "role" && cur.i === i) return close(true);
    opener = document.querySelector(`.hr-role[data-i="${i}"]`);
    cur = { kind: "role", i }; pressRoles(i); light(r.zone);
    openPop(roleHTML(r), "is-role", false);
  }
  // a building on the island: wide screens open its card in the corner; phones turn the fixed card under the island to it
  A.pickPlace = (id, el) => {
    const z = zone(id); if (!z) return;
    if (narrow()) { setPlace(PLACES.indexOf(id)); const pc = document.querySelector(".place-card"); if (pc) pc.scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
    if (cur && cur.kind === "place" && cur.id === id) return close(true);
    opener = el; cur = { kind: "place", id }; pressRoles(-1); light(id);
    openPop(placeHTML(z, true), "is-place", el && el.matches(":focus-visible"));
  };

  function close(back) {
    const pop = document.getElementById("role-pop"); if (pop) pop.classList.remove("open");
    pressRoles(-1); cur = null;
    light(narrow() ? (PLACES[placeIx] || null) : null);
    if (back && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) close(true); });
  document.addEventListener("click", (e) => {
    if (!cur || narrow()) return;
    if (e.target.closest("#role-pop, .hr-role, .hotspots .hs")) return;
    close(false);
  });

  /* phones: one place card under the island, with previous / next (and a swipe) so every building is reachable,
     even those the narrow painting crops. No X: it is part of the page. */
  let placeIx = 0, shown = false;
  function setPlace(i) {
    const box = document.querySelector(".quick .place-card"); if (!box) return;
    const n = PLACES.length; placeIx = ((i % n) + n) % n;
    const z = zone(PLACES[placeIx]); if (!z) return;
    const body = box.querySelector(".plc-body");
    body.classList.remove("in"); body.innerHTML = placeHTML(z, false); void body.offsetWidth; body.classList.add("in");
    box.querySelector(".plc-count").textContent = `${placeIx + 1} / ${n}`;
    if (!cur) light(z.id);
    // the map slides to the building the card now shows (not on the first fill: the opening view stays)
    if (shown && A.heroArt && A.heroArt.show) A.heroArt.show(z.id, ar() ? 0.24 : 0.76);   // beside the text, not under it
    shown = true;
  }
  function cards() {
    const box = document.querySelector(".quick"); if (!box) return;
    box.innerHTML = `<div class="place-card" aria-roledescription="${ar() ? "بطاقات الأماكن" : "place cards"}" aria-live="polite">
        <div class="plc-body"></div>
        <div class="plc-nav">
          <button type="button" class="plc-prev" aria-label="${ar() ? "المكان السابق" : "Previous place"}">${ic("arrow")}</button>
          <span class="plc-count"></span>
          <button type="button" class="plc-next" aria-label="${ar() ? "المكان التالي" : "Next place"}">${ic("arrow")}</button>
        </div>
      </div>`;
    const pc = box.querySelector(".place-card");
    pc.querySelector(".plc-prev").onclick = () => setPlace(placeIx - 1);
    pc.querySelector(".plc-next").onclick = () => setPlace(placeIx + 1);
    // a sideways swipe turns the card (right-to-left reading: a swipe to the right goes forward in Arabic)
    let sx = null, sy = 0;
    pc.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    pc.addEventListener("touchend", (e) => {
      if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      setPlace(placeIx + ((dx > 0) === ar() ? 1 : -1));
    }, { passive: true });
    shown = false; setPlace(placeIx);
    if (!narrow()) light(null);
    if (A.reveal) A.reveal();
  }
  // crossing the phone / wide line: put the card where that layout wants it
  let wasNarrow = narrow();
  addEventListener("resize", () => { if (narrow() === wasNarrow) return; wasNarrow = narrow(); close(false); });

  const orig = A.render; A.render = function () { orig.apply(this, arguments); cur = null; hero(); };
  hero();
})();
