/* Case-study page: project.html?p=<slug> */
(function () {
  const C = window.CONTENT, A = window.App, t = (o) => A.t(o), ic = A.icon, esc = A.esc;
  const slug = new URLSearchParams(location.search).get("p");
  const list = C.projects; const idx = Math.max(0, list.findIndex((p) => p.slug === slug)); const p = list[idx];

  // links & materials: website, source code, app, deck, document, video, account
  const TYPE_IC = { site: "globe", code: "code", app: "play", deck: "deck", doc: "file", video: "play", social: "sparkle" };
  function linksHtml(p) {
    const host = (u) => { try { return /^https?:/.test(u) ? new URL(u).hostname.replace(/^www\./, "") : (/\.pdf$/i.test(u) ? "PDF" : A.lang === "ar" ? "ملف" : "File"); } catch (e) { return ""; } };
    return `<div class="mats">${p.links.filter((l) => l.url).map((l) => `<a class="mat" href="${esc(l.url)}" target="_blank" rel="noopener">
      <span class="mat-ic">${ic(TYPE_IC[l.type] || "external")}</span>
      <span class="mat-t"><small>${esc(t((C.ui.linkTypes || {})[l.type]) || "")}</small><b>${esc(t(l.label))}</b><em dir="ltr">${esc(host(l.url))}</em></span>
      <span class="mat-go">${ic("external")}</span></a>`).join("")}</div>`;
  }
  // real screens from the project; click to view large
  function galleryHtml(p) {
    const g = p.gallery.filter((x) => x.src && x.src !== p.image);
    return `<div class="gal${g.length === 1 ? " one" : ""}">${g.map((x, i) => `<figure><button class="gal-open" data-i="${i}" aria-label="${esc(t(x.cap) || t(p.title))}"><img src="${esc(x.src)}" alt="${esc(t(x.cap) || "")}" loading="lazy"></button>${t(x.cap) ? `<figcaption>${esc(t(x.cap))}</figcaption>` : ""}</figure>`).join("")}</div>`;
  }
  function lightbox(i) {
    const g = p.gallery.filter((x) => x.src && x.src !== p.image); let k = i;
    const box = document.createElement("div"); box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    const paint = () => { box.innerHTML = `<button class="lb-x" aria-label="${A.lang === "ar" ? "إغلاق" : "Close"}">✕</button>
      ${g.length > 1 ? `<button class="lb-nav lb-prev" aria-label="Previous">‹</button><button class="lb-nav lb-next" aria-label="Next">›</button>` : ""}
      <figure><img src="${esc(g[k].src)}" alt="${esc(t(g[k].cap) || "")}">${t(g[k].cap) ? `<figcaption>${esc(t(g[k].cap))}</figcaption>` : ""}</figure>`; };
    const go = (d) => { k = (k + d + g.length) % g.length; paint(); };
    const close = () => { box.remove(); removeEventListener("keydown", key); };
    const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowLeft") go(A.lang === "ar" ? 1 : -1); if (e.key === "ArrowRight") go(A.lang === "ar" ? -1 : 1); };
    box.addEventListener("click", (e) => { if (e.target === box || e.target.closest(".lb-x")) close(); else if (e.target.closest(".lb-prev")) go(-1); else if (e.target.closest(".lb-next")) go(1); });
    addEventListener("keydown", key); paint(); document.body.appendChild(box); box.querySelector(".lb-x").focus();
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".gal-open"); if (b) lightbox(+b.dataset.i); });
  /* the case study starts with what came out of it and the real screens; the story follows in three short columns */
  function render() {
    const u = C.ui; const next = list[(idx + 1) % list.length]; const ar = A.lang === "ar";
    document.title = `${t(p.title)} — ${t(C.person.name)}`;
    const md = document.querySelector('meta[name="description"]'); if (md && p.summary) md.content = t(p.summary);
    const meta = [
      [u.myRole, t(p.role)],
      [{ ar: "السنة", en: "Year" }, p.year || "—"],
      [{ ar: "المجال", en: "Category" }, t(C.categories[p.cat])],
      p.status && !p.award ? [{ ar: "الحالة", en: "Status" }, t(p.status)] : null
    ].filter(Boolean);
    const hasGal = p.gallery && p.gallery.some((g) => g.src && g.src !== p.image), hasLinks = p.links && p.links.some((l) => l.url);
    const steps = t(p.approach) || [];
    document.getElementById("cs").innerHTML = `
      <div class="cs-bar"><div class="wrap">
        <a class="cs-back" href="index.html#projects">${ic("arrow")}<span>${t(u.back)}</span></a>
        <span class="cs-bar-t" aria-hidden="true">${esc(t(p.title))}</span>
        <a class="cs-next" href="project.html?p=${next.slug}"><span>${t(u.next)}: <b>${esc(t(next.title))}</b></span>${ic("arrow", "dir")}</a>
      </div></div>
      <section class="cs-hero"><div class="wrap">
        <div class="cs-top">
          <div class="cs-head">
            <p class="eyebrow">${ic("sparkle", "gold")}<span>${esc(t(C.categories[p.cat]))}${p.year ? ` · ${p.year}` : ""}</span></p>
            <h1>${esc(t(p.title))}</h1>
            <p class="cs-kick">${esc(t(p.kicker))}</p>
            ${p.award ? `<p class="cs-award">${ic("medal")}<span>${esc(t(p.award))}</span></p>` : ""}
          </div>
          <div class="cs-art">${A.visual(p, 1.1)}</div>
        </div>
      </div></section>
      <div class="wrap cs-main">
        <section class="cs-result" id="outcome" aria-labelledby="h-out">
          <h2 id="h-out">${t(u.outcome)}</h2>
          <ul class="res">${(t(p.outcome) || []).map((x, i) => `<li class="rv" style="--d:${i * 70}ms">${ic("star")}<span>${esc(x)}</span></li>`).join("")}</ul>
        </section>
        ${hasGal ? `<section class="cs-gal" id="gallery" aria-labelledby="h-gal"><h2 id="h-gal">${t(u.gallery || { ar: "لقطات من المشروع", en: "Screens & visuals" })}</h2>${galleryHtml(p)}</section>` : ""}
        <section class="cs-story" id="story" aria-label="${ar ? "القصة" : "The story"}">
          <div class="st rv"><h3>${t(u.challenge)}</h3><p>${esc(t(p.challenge))}</p></div>
          <div class="st rv"><h3>${ar ? "ما فعلته" : "What I did"}</h3><ol class="steps">${steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>
          <div class="st rv"><h3>${t(u.solution)}</h3><p>${esc(t(p.solution))}</p></div>
        </section>
        <section class="cs-about rv" aria-labelledby="h-ov">
          <div><h2 id="h-ov">${t(u.overview)}</h2><p>${esc(t(p.summary))}</p>${p.context ? `<p class="cs-ctx">${esc(t(p.context))}</p>` : ""}</div>
          <dl class="cs-meta">${meta.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        </section>
        ${hasLinks ? `<section class="cs-sec rv" id="links"><h2>${t(u.links)}</h2>${linksHtml(p)}</section>` : ""}
        <section class="cs-sec rv" id="tools"><h2>${t(u.tools)}</h2><p class="tags">${p.tools.map((x) => `<span>${esc(x)}</span>`).join("")}</p></section>
        <nav class="cs-nav">
          <a class="btn btn-ghost lg" href="index.html#projects">${t(u.back)}</a>
          <a class="btn btn-solid lg" href="project.html?p=${next.slug}">${t(u.next)}: ${esc(t(next.title))} ${ic("arrow", "dir")}</a>
        </nav>
      </div>`;
    // arriving from the summary sheet: the cover is the same element, carried over by the view transition
    if (sessionStorage.getItem("rz-from-sheet") === p.slug) { sessionStorage.removeItem("rz-from-sheet"); document.querySelector(".cs-art").style.viewTransitionName = "pcover"; }
    // the back bar shows the title once the big one has scrolled away
    const bar = document.querySelector(".cs-bar"), h1 = document.querySelector(".cs-head h1");
    if (bar && h1 && "IntersectionObserver" in window) new IntersectionObserver(([e]) => bar.classList.toggle("past", !e.isIntersecting), { rootMargin: "-70px 0px 0px 0px" }).observe(h1);
  }
  A.boot(render);
})();
