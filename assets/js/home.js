/* Professional View — renders every section of index.html from CONTENT. */
(function () {
  const C = window.CONTENT, A = window.App;
  let filter = "all";
  const t = (o) => A.t(o), ic = A.icon, esc = A.esc;
  const bySlug = (s) => C.projects.find((p) => p.slug === s);
  // every section opens with a small window onto its building on the island, and the building's name
  const head = (eyebrow, title, sub, id) => { const z = C.zones.find((x) => x.id === id);
    // the window is a <span> (a <div> would break out of the <p>); the place name only when it adds something
    const win = z && window.RWArt ? RWArt.paint(z.pos, .5).replace(/^<div/, "<span").replace(/<\/div>$/, "</span>") : "";
    // an index tab standing on the section's line: an arched door onto the building, the place, then the section
    const place = z ? esc(t(z.place)) : eyebrow, sec = z && t(z.place) !== eyebrow ? `<span class="st-sec">${eyebrow}</span>` : "";
    const mark = win ? `<span class="st-door" aria-hidden="true">${win}</span><span class="st-place">${place}</span>${sec}` : `${ic("sparkle", "gold")}<span>${eyebrow}</span>`;
    return `<header class="sec-h rv${win ? " has-tab" : ""}"><p class="eyebrow${win ? " sec-tab" : ""}">${mark}</p><h2 id="${id}-t">${title}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ""}</header>`; };

  function hero() {
    const p = C.person, u = C.ui;
    // The painting fills the first screen; the text sits over its open sky on the left (the island lives on the right of the art).
    const hero = document.getElementById("hero");
    hero.innerHTML = `
      <div class="hero-stage">
        <div id="hero-art" role="img" aria-label="${esc(t(u.worldTitle))}"></div>
        <div class="hero-veil" aria-hidden="true"></div>
        <p class="hero-hint" aria-hidden="true"><span>${esc(t(u.placeHint))}</span><svg viewBox="0 0 60 50" class="hh-arrow"><path d="M8 4 C 10 22, 22 36, 46 42"/><path d="M36 34 L47 42 L35 47"/></svg></p>
        <div class="role-pop" id="role-pop" aria-live="polite"></div>
      </div>
      <div class="hero-in">
        <div class="hero-txt">
          <h1 class="rv">${esc(t(p.name))}</h1>
          <p class="intro rv">${esc(t(p.intro))}</p>
          <div class="cta rv">
            <a class="btn btn-solid lg" href="#projects"><span>${t(u.viewWork)}</span>${ic("arrow", "dir")}</a>
            <a class="btn btn-ghost lg btn-map" href="world.html">${ic("map")}<span>${t(u.explore)}</span>${ic("arrow", "dir")}</a>
          </div>
        </div>
      </div>
      <div class="quick">
        ${[["about", [718, 385], u.aboutT], ["projects", [905, 255], u.sel], ["achievements", [1308, 175], u.achT], ["library", [1432, 335], u.libT]].map(([id, em, title], i) => `
          <a class="qcard rv" href="#${id}" style="--d:${i * 70}ms">
            <span class="qart">${window.RWArt.paint(em, 0.55)}</span>
            <span class="qtxt"><b>${t(title)}</b><em>${ic("arrow", "dir")}</em></span>
          </a>`).join("")}
      </div>`;
    const wide = () => innerWidth > 900;
    A.heroArt = window.RWArt.mount(document.getElementById("hero-art"), {
      fit: "cover", labels: true, pointer: hero, onPick: (id, el) => A.pickPlace && A.pickPlace(id, el),
      // the buildings sit away from the soft edge that faces the text
      anchor: (w, h) => { const rtl = A.lang === "ar"; return wide() ? { x: 1090, y: 400, fx: rtl ? 0.44 : 0.56, fy: 0.5 } : { x: 900, y: 360, fx: rtl ? 0.3 : 0.7, fy: 0.42 }; },
      panX: () => !wide(),
    });
    // a tap on the island anywhere but a building opens the full map (a drag never counts: the art swallows that click)
    const art = document.getElementById("hero-art");
    const tip = document.createElement("span"); tip.className = "art-go"; tip.setAttribute("aria-hidden", "true");
    tip.innerHTML = `${ic("map")}<span>${A.lang === "ar" ? "افتح الخريطة كاملة" : "Open the full map"}</span>`;
    document.querySelectorAll(".art-go").forEach((x) => x.remove()); document.body.appendChild(tip);   // outside the stage, so its soft edge never fades the note
    art.addEventListener("click", (e) => {
      if (e.target.closest(".hs") || document.querySelector("#role-pop.open")) return;
      location.href = "world.html";
    });
    if (matchMedia("(hover: hover)").matches) {
      art.addEventListener("pointermove", (e) => {
        const onSpot = e.target.closest(".hs");
        tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`;
        tip.classList.toggle("on", !onSpot && !document.querySelector("#role-pop.open"));
      });
      art.addEventListener("pointerleave", () => tip.classList.remove("on"));
    }
    // the island only lives while it is on screen (no work, no battery, once you scroll past it)
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => art.classList.toggle("art-still", !en.isIntersecting)).observe(art);
  }

  function about() {
    const a = C.about, u = C.ui, z = C.zones.find((x) => x.id === "about");
    document.getElementById("about").innerHTML = `<div class="wrap">
      ${head(t(u.nav.about), t(u.aboutT), "", "about")}
      <div class="about-g">
        <div class="about-txt rv">
          <p class="lead">${esc(t(a.lead))}</p>
          <p>${esc(t(a.body))}</p>
          ${a.now ? `<p class="ab-now"><span class="ab-dot"></span>${esc(t(a.now))}</p>` : ""}
        </div>
        <div class="about-side rv">
          ${z && window.RWArt ? `<div class="ab-town" aria-hidden="true">${RWArt.paint(z.pos, 1.15)}</div>` : ""}
          <dl class="facts">${a.facts.map((f) => `<div><dt>${esc(t(f.k))}</dt><dd>${esc(t(f.v))}</dd></div>`).join("")}</dl>
        </div>
      </div>
      ${a.seeking ? `<div class="ab-seek rv"><h3>${esc(t(a.seekingTitle))}</h3><p>${esc(t(a.seeking).trim())}</p></div>` : ""}
      ${a.approach ? `<div class="ab-row rv"><h3>${esc(t(a.approachTitle))}</h3><ol class="ab-path">${t(a.approach).map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>` : ""}
      <div class="ab-row rv"><h3>${t(u.interests)}</h3><p class="chips">${t(a.interests).map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</p></div>
      <div class="words" id="words"></div></div>`;
    words();
  }

  /* ---------- words from people who know her: read from the Google Form's published sheet, approved rows only ---------- */
  let wordsRows = null; // cached across re-renders (language switch)
  function parseCSV(txt) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (q) { if (c === '"') { if (txt[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && txt[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
      else f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function words() {
    const W = C.words, box = document.getElementById("words"); if (!W || !box) return;
    const invite = `<a class="btn btn-solid words-cta" href="${esc(W.form)}" target="_blank" rel="noopener">${ic("sparkle")}<span>${esc(t(W.cta))}</span></a>`;
    const paint = (rows) => {
      if (!rows.length) {   // nothing approved yet: just a quiet invitation
        box.className = "words empty rv in";
        box.innerHTML = `<p class="words-invite">${esc(t(W.invite))}</p>${invite}`; return;
      }
      // small glass "tweets" drifting right-to-left at random heights and speeds over the map's sky
      const lanes = [6, 30, 54, 76, 18, 64, 42];
      const cut = (x) => x.length > 120 ? x.slice(0, 117).replace(/\s+\S*$/, "") + "…" : x;
      const tw = (r, i) => { const dur = 26 + Math.random() * 18;
        return `<div class="tw" tabindex="0" dir="auto" style="--y:${lanes[i % lanes.length] + Math.random() * 5}%;--s:${(0.92 + Math.random() * 0.14).toFixed(2)};--dur:${dur.toFixed(1)}s;--delay:${(-(i / rows.length) * dur - Math.random() * 4).toFixed(1)}s">
          <div class="who"><b>${esc(r.name)}</b>${r.role ? `<span>${esc(r.role)}</span>` : ""}</div>
          <p class="short">${esc(cut(r.text))}</p>${r.text.length > 120 ? `<p class="full">${esc(r.text)}</p>` : ""}</div>`; };
      box.className = "words rv in";
      box.innerHTML = `<header class="words-h"><div><h3>${esc(t(W.title))}</h3><p>${esc(t(W.lead))}</p></div>${invite}</header>
        <div class="wsky" aria-label="${esc(t(W.title))}">${rows.slice(0, 12).map(tw).join("")}</div>`;
      // a tweet never hangs below the sky: lift it so its whole text shows, and again when it opens
      const fit = (el) => { const sky = el.parentElement; el.style.top = ""; const room = sky.clientHeight - 12;
        if (el.offsetTop + el.offsetHeight > room) el.style.top = Math.max(8, room - el.offsetHeight) + "px"; };
      const fitAll = () => box.querySelectorAll(".tw").forEach(fit);
      box.querySelectorAll(".tw").forEach((el) => {
        el.addEventListener("click", () => { el.classList.toggle("open"); fit(el); });
        ["mouseenter", "mouseleave", "focus", "blur"].forEach((ev) => el.addEventListener(ev, () => requestAnimationFrame(() => fit(el))));
      });
      requestAnimationFrame(fitAll); addEventListener("resize", fitAll);
      if (document.fonts) document.fonts.ready.then(fitAll);
    };
    if (wordsRows) return paint(wordsRows);
    paint([]);
    if (!W.csv) return;
    fetch(W.csv, { cache: "no-store" }).then((r) => r.ok ? r.text() : "").then((txt) => {
      const rows = parseCSV(txt || ""); if (rows.length < 2) { wordsRows = []; return paint([]); }
      const h = rows[0].map((x) => x.trim());
      const col = (re) => h.findIndex((x) => re.test(x));
      const iN = col(/الاسم|name/i), iR = col(/الصفة|العلاقة|role|relation/i), iT = col(/التعليق|comment|word/i), iA = col(/الاعتماد|approv/i);
      wordsRows = rows.slice(1).filter((r) => iA >= 0 && /^\s*(نعم|yes|✓)\s*$/i.test(r[iA] || ""))
        .map((r) => ({ name: (r[iN] || "").trim().slice(0, 60), role: (r[iR] || "").trim().slice(0, 80), text: (r[iT] || "").trim().slice(0, 420) }))
        .filter((r) => r.name && r.text).reverse();   // newest first
      paint(wordsRows);
    }).catch(() => { wordsRows = []; paint([]); });
  }

  /* ---------- projects ----------
     Selected work: three arched doors (the shape of the place cards). All work: a grid with real covers.
     Every card is a link to its case study; a plain click opens a summary sheet first (result first),
     whose button walks into the full page. Ctrl/Cmd-click, middle-click and no-JS still open the page. */
  const href = (p) => `project.html?p=${p.slug}`;
  const badge = (p) => p.image && p.logo ? `<span class="p-badge" style="--lbg:${esc(p.logoBg || "#F3EFE3")}"><img src="${esc(p.logo)}" alt=""></span>` : "";
  const prize = (p) => p.award ? `<span class="award">${ic("medal")}${esc(t(p.award))}</span>` : p.status ? `<span class="status">${esc(t(p.status))}</span>` : "";

  function projCard(p) {
    return `<a class="pcard rv" href="${href(p)}" data-slug="${p.slug}" aria-haspopup="dialog">
      <span class="p-art">${A.visual(p, 0.9)}</span>
      <span class="p-body">
        <span class="p-meta">${esc(t(C.categories[p.cat]))}${p.year ? ` · ${p.year}` : ""}</span>
        <b class="p-title">${esc(t(p.title))}</b>
        <span class="p-kick">${esc(t(p.kicker))}</span>
        <span class="p-foot">${prize(p)}<span class="more">${ar() ? "ملخص" : "Summary"} ${ic("arrow", "dir")}</span></span>
      </span>
    </a>`;
  }

  function projects() {
    const u = C.ui;
    const count = (k) => C.projects.filter((p) => k === "all" || p.cat === k).length;
    // featured projects lead the list
    const order = (l) => l.filter((p) => p.featured).concat(l.filter((p) => !p.featured));
    const shown = order(C.projects.filter((p) => filter === "all" || p.cat === filter));
    document.getElementById("projects").innerHTML = `<div class="wrap">
      ${head(t(u.nav.projects), t(u.allProjects), t(u.selSub), "projects")}
      <div class="all-h rv">
        <div class="filters" role="tablist">${Object.keys(C.categories).filter((k) => count(k)).map((k) => `<button role="tab" aria-selected="${k === filter}" data-f="${k}">${esc(t(C.categories[k]))}<span class="n">${count(k)}</span></button>`).join("")}</div>
      </div>
      <div class="pgrid">${shown.map(projCard).join("")}</div>
    </div>`;
    document.querySelectorAll(".filters button").forEach((b) => b.onclick = () => {
      filter = b.dataset.f;
      const grid = document.querySelector(".pgrid"); const list = order(C.projects.filter((p) => filter === "all" || p.cat === filter));
      document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      // only the cards change (no flash of the whole section)
      const swap = () => { grid.innerHTML = list.map(projCard).join(""); grid.querySelectorAll(".rv").forEach((x) => x.classList.add("in")); };
      if (document.startViewTransition && !reduce()) document.startViewTransition(swap); else swap();
    });
  }

  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ar = () => A.lang === "ar";
  function sheetHTML(p) {
    const u = C.ui; const out = t(p.outcome) || [];
    return `<div class="ps-in">
      <button type="button" class="ps-x" aria-label="${ar() ? "إغلاق" : "Close"}">${ic("close")}</button>
      <div class="ps-art">${A.visual(p, 1)}</div>
      <div class="ps-body">
        <p class="ps-meta">${esc(t(C.categories[p.cat]))}${p.year ? ` · ${p.year}` : ""}</p>
        <h2 id="ps-title">${esc(t(p.title))}</h2>
        <p class="ps-kick">${esc(t(p.kicker))}</p>
        ${p.award ? `<p class="ps-award">${ic("medal")}<span>${esc(t(p.award))}</span></p>` : ""}
        <h3>${t(u.outcome)}</h3>
        <ul class="ps-out">${out.slice(0, 3).map((x) => `<li>${ic("star")}<span>${esc(x)}</span></li>`).join("")}</ul>
        <p class="ps-role">${ic("compass")}<span><b>${t(u.myRole)}:</b> ${esc(t(p.role))}</span></p>
        <div class="ps-go">
          <a class="btn btn-solid" href="${href(p)}">${ar() ? "ادخل المشروع كاملًا" : "Open the full case study"} ${ic("arrow", "dir")}</a>
        </div>
      </div>
    </div>`;
  }
  let opener = null;
  function openSheet(p, from) {
    let dlg = document.getElementById("psheet");
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.id = "psheet"; dlg.className = "psheet"; dlg.setAttribute("aria-labelledby", "ps-title");
      document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".ps-x")) closeSheet(); });
      dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeSheet(); });
    }
    opener = from;
    const art = from.querySelector(".door-arch, .p-art");
    const show = () => {
      if (art) art.style.viewTransitionName = "";
      dlg.innerHTML = sheetHTML(p); dlg.showModal();
      dlg.querySelector(".ps-art").style.viewTransitionName = "pcover";
      dlg.querySelector(".ps-go a").focus({ preventScroll: true });
      // walking into the page: the cover carries over (cross-document view transition, where supported)
      dlg.querySelector(".ps-go a").addEventListener("click", () => sessionStorage.setItem("rz-from-sheet", p.slug));
    };
    if (document.startViewTransition && !reduce() && art) {
      art.style.viewTransitionName = "pcover";
      from.classList.add("opening");
      setTimeout(() => { document.startViewTransition(show).finished.finally(() => from.classList.remove("opening")); }, from.classList.contains("door") ? 260 : 0);
    } else if (document.startViewTransition && !reduce()) document.startViewTransition(show);   // a proof link: a soft cross-fade
    else show();
  }
  function closeSheet() {
    const dlg = document.getElementById("psheet"); if (!dlg || !dlg.open) return;
    const art = opener && opener.querySelector(".door-arch, .p-art");
    const done = () => { dlg.close(); const c = dlg.querySelector(".ps-art"); if (c) c.style.viewTransitionName = ""; if (art) art.style.viewTransitionName = "pcover"; };
    const after = () => { if (art) art.style.viewTransitionName = ""; if (opener) opener.focus({ preventScroll: true }); opener = null; };
    if (document.startViewTransition && !reduce() && art) document.startViewTransition(done).finished.finally(after);
    else { done(); after(); }
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.door, a.pcard, a.proof[data-slug]"); if (!a || e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // new tab / window: let the link work
    const p = bySlug(a.dataset.slug); if (!p) return;
    e.preventDefault(); openSheet(p, a);
  });

  /* the career journey as a river from the first step to now: every station opens on its own (more than one can stay open),
     "open all" scans everything, and "fold all" appears once two or more are open. Stations that ended in an award glow gold. */
  function experience() {
    const u = C.ui;
    const norm = (x) => String(x || "").replace(/[:：—–\-|·«»"]/g, " ").replace(/\s+/g, " ").trim();
    const prizeOf = (e) => { const key = norm(t(e.org).split("|")[0]).split(" ").slice(0, 2).join(" ");
      return key && C.achievements.find((a) => norm(t(a.org)).includes(key)); };
    const yrs = C.experience.map((e) => String(t(e.date) || "")).join(" ").match(/\d{4}/g) || [];
    const first = yrs.length ? Math.min(...yrs) : "";
    document.getElementById("experience").innerHTML = `<div class="wrap">
      ${head(t(u.nav.experience), t(u.expT), "", "experience")}
      <div class="jr-bar rv">
        <p>${C.experience.length} ${ar() ? "محطات" : "stations"} · ${first} – ${ar() ? "الآن" : "now"}</p>
        <button type="button" class="jr-all" aria-controls="river">${ar() ? "افتح الكل" : "Open all"}</button>
      </div>
      <ol class="tl jr" id="river">${C.experience.map((e, i) => { const a = prizeOf(e); return `<li class="rv${a ? " gold" : ""}">
        <span class="tl-dot">${a ? ic("medal") : ""}</span>
        <details class="tl-item"${i === 0 ? " open" : ""}>
          <summary>
            <span class="tl-date" dir="auto">${esc(t(e.date))}</span>
            <span class="tl-h"><b>${esc(t(e.role))}</b><span class="tl-org">${esc(t(e.org))}</span></span>
            ${a ? `<span class="tl-prize">${ic("medal")}${esc(t(a.title))}</span>` : ""}
            <span class="tl-chev" aria-hidden="true">${ic("arrow")}</span>
          </summary>
          <ul class="tl-pts">${t(e.points).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </details></li>`; }).join("")}</ol>
    </div>`;
    syncRiver();
  }
  // delegated, so the station list can be re-rendered (language, draft, looks) without losing its controls
  function syncRiver() {
    const btn = document.querySelector(".jr-all"); if (!btn) return;
    const fold = document.querySelectorAll("#river details[open]").length >= 2;
    btn.textContent = fold ? (ar() ? "طي الكل" : "Fold all") : (ar() ? "افتح الكل" : "Open all"); btn.dataset.fold = fold ? "1" : "";
  }
  document.addEventListener("toggle", (e) => { if (e.target.closest && e.target.closest("#river")) syncRiver(); }, true);
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".jr-all"); if (!btn) return;
    const fold = btn.dataset.fold === "1", river = document.getElementById("river");
    river.querySelectorAll("details").forEach((d) => { d.open = !fold; }); syncRiver();
    if (fold) river.scrollIntoView({ block: "nearest", behavior: reduce() ? "auto" : "smooth" });
  });

  function achievements() {
    const u = C.ui;
    document.getElementById("achievements").innerHTML = `<div class="wrap">
      ${head(t(u.nav.achievements), t(u.achT), "", "achievements")}
      <div class="ach">${C.achievements.map((a, i) => {
        const p = a.project && bySlug(a.project);
        return `<article class="acard rv ${i === 0 ? "top" : ""}"><span class="a-ic">${ic(a.icon)}</span>
          <div><h3>${esc(t(a.title))}</h3><p>${esc(t(a.org))}</p>
          <p class="a-meta">${a.year ? `<span>${a.year}</span>` : ""}${p ? `<a href="project.html?p=${p.slug}">${esc(t(p.title))} ${ic("arrow", "dir")}</a>` : ""}</p></div></article>`;
      }).join("")}</div>
    </div>`;
  }

  /* ---------- library: proof first (on green), then education arches, certificates, courses + languages.
     Everything opens on a tap; long lists start folded so the section stays short. ---------- */
  const L_ = (ar_, en_) => ar() ? ar_ : en_;
  const pm = `<i class="pm" aria-hidden="true"></i>`;
  function library() {
    const u = C.ui, L = C.library;
    const COURSE_N = 5, extra = Math.max(0, L.courses.length - COURSE_N);
    const books = ["#2F4738", "#80604A", "#3E5A47", "#C9A45C", "#7A4650", "#405D4B", "#DCE5D6", "#6B4F3B", "#24372B"];
    document.getElementById("library").innerHTML = `<div class="wrap">
      ${head(t(u.nav.library), t(u.libT), t(u.libSub), "library")}
      ${strengths()}
      <section class="lb-sec rv" id="lb-edu"><div class="lb-h"><h3>${t(u.edu)}</h3>
          <button type="button" class="lb-all" data-for="lb-edu" aria-expanded="false">${L_("افتح الكل", "Open all")}</button></div>
        <div class="lb-edu">${L.education.map((e) => `<details class="lb-arch"><summary><span class="lb-yr">${e.y}</span><b>${esc(t(e.t))}</b>${pm}</summary><p>${esc(t(e.o))}</p></details>`).join("")}</div>
      </section>
      <section class="lb-sec rv"><div class="lb-h"><h3>${t(u.certs)}</h3></div>
        <div class="lb-certs">${L.certifications.map((e) => { const [ab, ...rest] = t(e.t).split(" — ");
          return `<details class="lb-cert"><summary><span class="seal" dir="ltr">${ic("medal")}<i>${esc(ab)}</i></span><b dir="ltr">${esc(rest.join(" — ") || ab)}</b>${pm}</summary><p>${esc(t(e.o))}</p></details>`; }).join("")}</div>
      </section>
      <div class="lb-two">
        <section class="lb-sec rv" id="lb-courses"><div class="lb-h"><h3>${t(u.courses)}</h3></div>
          <div class="lb-books">${L.courses.map((e, i) => { const c = books[i % books.length], light = /^#(DCE|C9A)/i.test(c);
            return `<details class="lb-book${light ? " light" : ""}" style="--c:${c};--o:${[0, 14, 4, 20, 8, 2, 16][i % 7]}px"${i >= COURSE_N ? " hidden" : ""}><summary><b>${esc(t(e.t))}</b>${pm}</summary><p>${esc(t(e.o))}</p></details>`; }).join("")}
            <span class="lb-plank" aria-hidden="true"></span></div>
          ${extra ? `<button type="button" class="lb-more" aria-expanded="false">${L_(`اعرض كل الدورات (${L.courses.length})`, `Show all ${L.courses.length} courses`)}</button>` : ""}
        </section>
        <section class="lb-sec rv"><div class="lb-h"><h3>${t(u.langs)}</h3></div>
          <ul class="lb-langs">${L.languages.map((l) => { const glyph = { "العربية": "ض", "الإنجليزية": "En", "اليابانية": "あ", "الصينية": "中" }[l.l.ar] || t(l.l).slice(0, 1);
            const segs = [0, 1, 2, 3, 4].map((k) => `<circle class="${k < l.n ? "on" : ""}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="16 84" stroke-dashoffset="${-2 - k * 20}"/>`).join("");
            return `<li><span class="dial" role="img" aria-label="${esc(t(l.v))} (${l.n}/5)"><svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-90 50 50)">${segs}</g></svg><span>${esc(glyph)}</span></span><b>${esc(t(l.l))}</b><small>${esc(t(l.v))}</small></li>`; }).join("")}</ul>
        </section>
      </div>
      <section class="lb-sec rv" id="lb-skills"><div class="lb-h"><h3>${t(u.allSkills || { ar: "كل المهارات والأدوات", en: "All skills & tools" })}</h3>
          <button type="button" class="lb-all" data-for="lb-skills" aria-expanded="false">${L_("افتح الكل", "Open all")}</button></div>
        <div class="lb-tools">${L.skills.map((s) => { const it = t(s.items);
          return `<details class="lb-tool"><summary><b>${esc(t(s.g))}</b><small>${it.length} ${L_(it.length > 10 ? "مهارة" : "مهارات", "skills")}</small>${pm}</summary><p class="chips">${it.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</p></details>`; }).join("")}</div>
      </section>
    </div>`;
    const box = document.getElementById("library");
    box.querySelectorAll(".lb-all").forEach((b) => b.onclick = () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      document.getElementById(b.dataset.for).querySelectorAll("details").forEach((d) => d.open = open);
      b.setAttribute("aria-expanded", String(open)); b.textContent = open ? L_("اطوِ الكل", "Fold all") : L_("افتح الكل", "Open all");
    });
    const more = box.querySelector(".lb-more");
    if (more) more.onclick = () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      box.querySelectorAll(".lb-book").forEach((d, i) => { if (i >= COURSE_N) d.hidden = !open; });
      more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? L_("اعرض أقل", "Show fewer") : L_(`اعرض كل الدورات (${L.courses.length})`, `Show all ${L.courses.length} courses`);
    };
  }

  /* strengths with their proof: on a green panel, the field on the start side and its skills beside it.
     No covers here (the projects already show them): each proof is a small chip with the project's mark,
     and it opens that project's summary sheet. */
  function strengths() {
    const S = C.library.strengths || []; if (!S.length) return "";
    const u = C.ui;
    const mark = (p) => p.logo ? `<span class="pf-mark" style="--lbg:${esc(p.logoBg || "#F3EFE3")}"><img src="${esc(p.logo)}" alt=""></span>`
      : `<span class="pf-mark" style="--lbg:${esc(p.logoBg || "#2F4738")}"><i>${esc(t(p.title).slice(0, 1))}</i></span>`;
    return `<section class="lb-proof rv" aria-labelledby="pf-t">
      <header class="lb-h"><div><h3 id="pf-t">${L_("مهاراتي ودليلها", "Skills, with proof")}</h3><p>${L_("كل مهارة معها العمل اللي يثبتها. اضغط على الدليل لترى ملخّصه.", "Each skill comes with the work that proves it. Tap a proof for its summary.")}</p></div></header>
      ${S.map((f) => `<div class="pf-row"><h4>${esc(t(f.g))}</h4><ul>${f.items.map((it) => { const p = it.project && bySlug(it.project);
        const link = p ? `<a class="proof" href="project.html?p=${p.slug}" data-slug="${p.slug}" aria-haspopup="dialog">${mark(p)}<span>${esc(t(p.title))}</span>${ic("arrow", "dir")}</a>`
          : it.href ? `<a class="proof" href="${esc(it.href)}"><span>${esc(t(it.proof) || t(u.proof))}</span>${ic("arrow", "dir")}</a>` : "";
        return `<li><b>${esc(t(it.s))}</b><small>${esc(t(it.note))}</small>${link}</li>`; }).join("")}</ul></div>`).join("")}
    </section>`;
  }

  function contact() {
    const u = C.ui, p = C.person;
    document.getElementById("contact").innerHTML = `<div class="wrap"><div class="contact rv">
      <div class="c-art">${window.RWArt.paint([1412, 520], 0.95)}</div>
      <div class="c-txt">
        <p class="eyebrow light">${ic("sparkle", "gold")}<span>${t(u.nav.contact)}</span></p>
        <h2 id="contact-t">${t(u.contactT)}</h2>
        <p>${t(u.contactSub)}</p>
        <div class="c-btns">
          <a class="btn btn-ivory lg" href="mailto:${p.email}">${ic("mail")}<span dir="ltr">${p.email}</span></a>
          <a class="btn btn-line lg" href="${p.linkedin}" target="_blank" rel="noopener">${ic("linkedin")}<span>LinkedIn</span></a>
          <a class="btn btn-line lg" href="${p.github}" target="_blank" rel="noopener">${ic("github")}<span>GitHub</span></a>
          <a class="btn btn-line lg" href="cv.html">${ic("download")}<span>${t(u.cv)}</span></a>
        </div>
      </div>
    </div></div>`;
  }

  function render() { if (!document.startViewTransition) document.documentElement.classList.add("no-vt"); hero(); about(); projects(); experience(); achievements(); library(); contact(); }
  A.boot(render);

  // highlight current section in nav
  const secs = ["about", "projects", "experience", "achievements", "library", "contact"];
  const spy = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("on", a.dataset.sec === e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach((s) => spy.observe(document.getElementById(s)));
})();
