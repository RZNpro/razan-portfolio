/* Professional View — renders every section of index.html from CONTENT. */
(function () {
  const C = window.CONTENT, A = window.App;
  let filter = "all";
  const t = (o) => A.t(o), ic = A.icon, esc = A.esc;
  const bySlug = (s) => C.projects.find((p) => p.slug === s);
  // every section opens with a small window onto its building on the island, and the building's name
  const head = (eyebrow, title, sub, id) => { const z = C.zones.find((x) => x.id === id);
    // the window is a <span> (a <div> would break out of the <p>); the place name only when it adds something
    const win = z && window.RWArt ? RWArt.paint(z.pos, .34).replace(/^<div/, "<span").replace(/<\/div>$/, "</span>") : "";
    const label = z && t(z.place) !== eyebrow ? `${esc(t(z.place))} · ${eyebrow}` : eyebrow;
    const mark = win ? `<span class="sh-win" aria-hidden="true">${win}</span><span>${label}</span>` : `${ic("sparkle", "gold")}<span>${eyebrow}</span>`;
    return `<header class="sec-h rv"><p class="eyebrow">${mark}</p><h2 id="${id}-t">${title}</h2>${sub ? `<p class="sec-sub">${sub}</p>` : ""}</header>`; };

  function hero() {
    const p = C.person, u = C.ui;
    // The painting fills the first screen; the text sits over its open sky on the left (the island lives on the right of the art).
    const hero = document.getElementById("hero");
    hero.innerHTML = `
      <div class="hero-stage">
        <div id="hero-art" role="img" aria-label="${esc(t(u.worldTitle))}"></div>
        <div class="hero-veil" aria-hidden="true"></div>
        <p class="hero-hint" aria-hidden="true">${ic("map")}<span>${esc(t(u.placeHint))}</span></p>
        <div class="role-pop" id="role-pop" aria-live="polite"></div>
      </div>
      <div class="hero-in">
        <div class="hero-txt">
          <h1 class="rv">${esc(t(p.name))}</h1>
          <p class="intro rv">${esc(t(p.intro))}</p>
          <div class="cta rv">
            <a class="btn btn-solid lg" href="#projects"><span>${t(u.viewWork)}</span>${ic("arrow", "dir")}</a>
            <a class="btn btn-ghost lg" href="world.html">${ic("map")}<span>${t(u.explore)}</span></a>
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
  }

  function about() {
    const a = C.about, u = C.ui;
    document.getElementById("about").innerHTML = `<div class="wrap">
      ${head(t(u.nav.about), t(u.aboutT), "", "about")}
      <div class="about-g">
        <div class="about-txt rv">
          <p class="lead">${esc(t(a.lead))}</p>
          <p>${esc(t(a.body))}</p>
          ${a.now ? `<p class="ab-now"><span class="ab-dot"></span>${esc(t(a.now))}</p>` : ""}
          ${a.approach ? `<h3 class="mini">${esc(t(a.approachTitle))}</h3><ol class="ab-steps">${t(a.approach).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
          ${a.seeking ? `<h3 class="mini">${esc(t(a.seekingTitle))}</h3><p class="ab-seek">${esc(t(a.seeking))}</p>` : ""}
          <h3 class="mini">${t(u.interests)}</h3>
          <p class="chips">${t(a.interests).map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</p>
        </div>
        <dl class="facts rv">
          ${a.facts.map((f) => `<div><dt>${esc(t(f.k))}</dt><dd>${esc(t(f.v))}</dd></div>`).join("")}
        </dl>
      </div>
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
      box.querySelectorAll(".tw").forEach((el) => el.addEventListener("click", () => el.classList.toggle("open")));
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

  function door(p, i) {
    return `<a class="door rv" href="${href(p)}" data-slug="${p.slug}" style="--d:${i * 90}ms" aria-haspopup="dialog">
      <span class="door-arch">${A.visual(p, 1)}${badge(p)}<span class="door-light" aria-hidden="true"></span></span>
      <span class="door-txt">
        <small>${esc(t(C.categories[p.cat]))}${p.year ? ` · ${p.year}` : ""}</small>
        <b>${esc(t(p.title))}</b>
        <em>${esc(t(p.kicker))}</em>
        ${prize(p)}
      </span>
    </a>`;
  }
  function projCard(p) {
    return `<a class="pcard rv" href="${href(p)}" data-slug="${p.slug}" aria-haspopup="dialog">
      <span class="p-art">${A.visual(p, 0.9)}${badge(p)}</span>
      <span class="p-body">
        <span class="p-meta">${esc(t(C.categories[p.cat]))}${p.year ? ` · ${p.year}` : ""}</span>
        <b class="p-title">${esc(t(p.title))}</b>
        <span class="p-kick">${esc(t(p.kicker))}</span>
        <span class="tags">${p.tags.slice(0, 3).map((x) => `<span>${esc(x)}</span>`).join("")}</span>
        <span class="p-foot">${prize(p)}<span class="more">${ar() ? "ملخص" : "Summary"} ${ic("arrow", "dir")}</span></span>
      </span>
    </a>`;
  }

  function projects() {
    const u = C.ui; const feat = C.projects.filter((p) => p.featured);
    // "All work" lists every project, featured ones included, so no category is ever empty.
    const count = (k) => C.projects.filter((p) => k === "all" || p.cat === k).length;
    const shown = C.projects.filter((p) => filter === "all" || p.cat === filter);
    document.getElementById("projects").innerHTML = `<div class="wrap">
      ${head(t(u.nav.projects), t(u.sel), t(u.selSub), "projects")}
      <div class="doors">${feat.map(door).join("")}</div>
      <div class="all-h rv"><h3>${t(u.allProjects)}</h3>
        <div class="filters" role="tablist">${Object.keys(C.categories).filter((k) => count(k)).map((k) => `<button role="tab" aria-selected="${k === filter}" data-f="${k}">${esc(t(C.categories[k]))}<span class="n">${count(k)}</span></button>`).join("")}</div>
      </div>
      <div class="pgrid">${shown.map(projCard).join("")}</div>
    </div>`;
    document.querySelectorAll(".filters button").forEach((b) => b.onclick = () => {
      filter = b.dataset.f;
      const grid = document.querySelector(".pgrid"); const list = C.projects.filter((p) => filter === "all" || p.cat === filter);
      document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      // only the cards change (no flash of the whole section)
      const swap = () => { grid.innerHTML = list.map(projCard).join(""); grid.querySelectorAll(".rv").forEach((x) => x.classList.add("in")); };
      if (document.startViewTransition && !reduce()) document.startViewTransition(swap); else swap();
    });
  }

  /* the summary sheet: one <dialog>, filled per project */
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

  function library() {
    const u = C.ui, L = C.library;
    document.getElementById("library").innerHTML = `<div class="wrap">
      ${head(t(u.nav.library), t(u.libT), t(u.libSub), "library")}
      <div class="lib">
        <section class="shelf rv"><h3>${ic("cap")}${t(u.edu)}</h3>
          ${L.education.map((e) => `<div class="li"><p class="li-t">${esc(t(e.t))}</p><p class="li-o">${esc(t(e.o))}</p><span class="yr">${e.y}</span></div>`).join("")}
          <h3 class="mt">${ic("medal")}${t(u.certs)}</h3>
          ${L.certifications.map((e) => `<div class="li"><p class="li-t" dir="ltr">${esc(t(e.t))}</p><p class="li-o">${esc(t(e.o))}</p></div>`).join("")}
        </section>
        <section class="shelf rv"><h3>${ic("book")}${t(u.courses)}</h3>
          ${L.courses.map((e) => `<div class="li sm"><p class="li-t">${esc(t(e.t))}</p><p class="li-o">${esc(t(e.o))}</p></div>`).join("")}
          <h3 class="mt">${ic("globe")}${t(u.langs)}</h3>
          <div class="langs">${L.languages.map((l) => `<div><span>${esc(t(l.l))}</span><i class="dots" aria-label="${esc(t(l.v))}">${[1, 2, 3, 4, 5].map((n) => `<b class="${n <= l.n ? "on" : ""}"></b>`).join("")}</i><em>${esc(t(l.v))}</em></div>`).join("")}</div>
        </section>
      </div>
      ${strengths()}
      <details class="all-skills">
        <summary><span>${t(u.allSkills || { ar: "كل المهارات والأدوات", en: "All skills & tools" })}</span>${ic("arrow")}</summary>
        <div class="skills">${L.skills.map((s) => `<section class="sk"><h3>${esc(t(s.g))}</h3><p class="chips">${t(s.items).map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</p></section>`).join("")}</div>
      </details>
    </div>`;
  }

  /* strengths with their proof: one floating island per field (a window onto its building), three or so skills each,
     and every skill opens the project that proves it (the summary sheet first, like a project card) */
  function strengths() {
    const S = C.library.strengths || []; if (!S.length) return "";
    const u = C.ui;
    return `<div class="isles">${S.map((f, i) => { const z = C.zones.find((x) => x.id === f.art); return `<section class="isle rv" style="--d:${i * 80}ms">
      <header><span class="isle-art" aria-hidden="true">${z && window.RWArt ? RWArt.paint(z.pos, .55) : ""}</span>
        <h3>${esc(t(f.g))}</h3><span class="isle-n">${f.items.length} ${ar() ? (f.items.length > 2 ? "أدلة" : "دليلان") : "proofs"}</span></header>
      <ul>${f.items.map((it) => { const p = it.project && bySlug(it.project);
        const link = p ? `<a class="proof" href="project.html?p=${p.slug}" data-slug="${p.slug}" aria-haspopup="dialog">${t(u.proof)}: ${esc(t(p.title))} ${ic("arrow", "dir")}</a>`
          : it.href ? `<a class="proof" href="${esc(it.href)}">${t(u.proof)}: ${esc(t(it.proof) || "")} ${ic("arrow", "dir")}</a>` : "";
        return `<li><b>${esc(t(it.s))}</b><span>${esc(t(it.note))}</span>${link}</li>`; }).join("")}</ul>
    </section>`; }).join("")}</div>`;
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
