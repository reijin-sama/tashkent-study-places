/* ==========================================================================
   StudySpot Tashkent: application logic (vanilla JS, no dependencies)
   Data comes from places.js (window.PLACES, window.SITE_CONFIG).
   ========================================================================== */
(function () {
  "use strict";

  const PLACES = Array.isArray(window.PLACES) ? window.PLACES : [];
  const CONFIG = Object.assign({ myMapsId: "", center: [41.3111, 69.2797], zoom: 12 }, window.SITE_CONFIG || {});
  const NC = "Needs confirmation";

  /* ---------- DOM ---------- */
  const $ = (sel) => document.querySelector(sel);
  const el = {
    list: $("#placeList"),
    listView: $("#listView"),
    detail: $("#detail"),
    search: $("#searchInput"),
    searchClear: $("#searchClear"),
    chips: document.querySelectorAll(".chip[data-filter]"),
    budget: $("#budgetSelect"),
    sort: $("#sortSelect"),
    count: $("#resultCount"),
    reset: $("#resetBtn"),
    empty: $("#emptyState"),
    emptyReset: $("#emptyReset"),
    mapFrame: $("#mapFrame"),
    mapLoading: $("#mapLoading"),
    mapArea: $("#mapArea"),
    allBtn: $("#allBtn"),
    mapSelected: $("#mapSelected"),
    mapHint: $("#mapHint"),
    mapInfoBtn: $("#mapInfoBtn"),
    mapInfo: $("#mapInfo"),
    homeLink: $("#homeLink"),
    lb: $("#lightbox"),
    lbImg: $("#lbImg"),
    lbCaption: $("#lbCaption"),
    lbPrev: $("#lbPrev"),
    lbNext: $("#lbNext"),
    lbClose: $("#lbClose")
  };

  /* ---------- State ---------- */
  const state = {
    query: "",
    filters: { free: false, wifi: false, power: false, quiet: false },
    budget: "all",
    sort: "default",
    selectedId: null,
    detailOpen: false,
    visible: PLACES.slice(),
    lightbox: { place: null, index: 0 },
    hintDismissed: false
  };

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const norm = (s) => String(s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’'`!&.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const icon = (name, cls) => `<svg class="icon${cls ? " " + cls : ""}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  const photo = (p, n, thumb) => `images/${p.slug}/${n}${thumb ? "-thumb" : ""}.jpg`;

  const byId = (id) => PLACES.find((p) => p.id === id) || null;
  const bySlug = (slug) => PLACES.find((p) => p.slug === slug) || null;

  /** Status → pill style + label */
  const STATUS = {
    "available":          { cls: "ok",      label: "Available" },
    "limited":            { cls: "limited", label: "Limited" },
    "not-available":      { cls: "no",      label: "Not available" },
    "needs-confirmation": { cls: "unknown", label: NC }
  };
  const NOISE = {
    "quiet":              { cls: "ok",      label: "Quiet" },
    "moderate":           { cls: "limited", label: "Moderate" },
    "busy":               { cls: "limited", label: "Can get noisy" },
    "needs-confirmation": { cls: "unknown", label: NC }
  };
  const statusOf = (s) => STATUS[s] || STATUS["needs-confirmation"];
  const noiseOf = (s) => NOISE[s] || NOISE["needs-confirmation"];
  const pill = (cls, label) => `<span class="pill pill--${cls}">${esc(label)}</span>`;

  /* ---------- Map URLs (free, keyless Google Maps embeds) ---------- */
  const placeTarget = (p) => (Array.isArray(p.coords) && p.coords.length === 2) ? p.coords.join(",") : p.mapQuery;

  const mapUrl = {
    place: (p) => `https://maps.google.com/maps?q=${encodeURIComponent(placeTarget(p))}&z=${p.coords ? 17 : 16}&hl=en&output=embed`,
    overview: () => CONFIG.myMapsId
      ? `https://www.google.com/maps/d/embed?mid=${encodeURIComponent(CONFIG.myMapsId)}&hl=en`
      : `https://maps.google.com/maps?ll=${CONFIG.center[0]},${CONFIG.center[1]}&z=${CONFIG.zoom}&t=m&hl=en&output=embed`,
    directions: (p) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(placeTarget(p))}`,
    open: (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeTarget(p))}`
  };

  let mapLoadTimer = null;
  function onMapLoad() {
    clearTimeout(mapLoadTimer);
    el.mapLoading.classList.add("is-done");
  }
  /*
   * A fresh <iframe> is created for every map change. Changing the src of an
   * existing iframe adds entries to the browser history, which would make the
   * Back button step through old map views instead of closing the panel.
   */
  function setMapSrc(url) {
    if (el.mapFrame.getAttribute("src") === url) return;
    el.mapLoading.classList.remove("is-done");
    clearTimeout(mapLoadTimer);
    mapLoadTimer = setTimeout(onMapLoad, 8000);
    const frame = el.mapFrame.cloneNode(false);
    frame.setAttribute("src", url);
    frame.addEventListener("load", onMapLoad);
    el.mapFrame.replaceWith(frame);
    el.mapFrame = frame;
  }

  /* ---------- Filtering & sorting ---------- */
  function matches(p) {
    const f = state.filters;
    if (f.free && !p.budget.free) return false;
    if (f.wifi && p.wifi.status !== "available") return false;
    if (f.power && !(p.power.status === "available" || p.power.status === "limited")) return false;
    if (f.quiet && p.noise.level !== "quiet") return false;

    const price = p.budget.minPrice;
    if (state.budget === "low" && !(price <= 5000)) return false;
    if (state.budget === "budget" && !(price < 30000)) return false;
    if (state.budget === "mid" && !(price >= 30000)) return false;

    if (state.query) {
      const hay = norm([p.name, p.type].concat(p.addresses || []).join(" "));
      const words = norm(state.query).split(" ").filter(Boolean);
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function sorted(list) {
    const out = list.slice();
    const price = (p) => (typeof p.budget.minPrice === "number" ? p.budget.minPrice : Infinity);
    switch (state.sort) {
      case "price-asc": out.sort((a, b) => price(a) - price(b) || a.id - b.id); break;
      case "price-desc": out.sort((a, b) => price(b) - price(a) || a.id - b.id); break;
      case "name": out.sort((a, b) => a.name.localeCompare(b.name)); break;
      default: out.sort((a, b) => a.id - b.id);
    }
    return out;
  }

  const filtersActive = () =>
    state.query !== "" || state.budget !== "all" || state.sort !== "default" ||
    Object.values(state.filters).some(Boolean);

  /* ---------- List rendering ---------- */
  function featBadge(kind, statusKey) {
    let s, name, label;
    if (kind === "noise") { s = noiseOf(statusKey); name = "volume"; label = "Noise: " + s.label; }
    else { s = statusOf(statusKey); name = kind === "wifi" ? "wifi" : "plug"; label = (kind === "wifi" ? "Wi-Fi: " : "Power outlets: ") + s.label; }
    return `<span class="feat feat--${s.cls}" title="${esc(label)}" aria-label="${esc(label)}" role="img">${icon(name)}</span>`;
  }

  function cardHTML(p) {
    const sel = p.id === state.selectedId;
    const free = p.budget.free;
    return `
      <li>
        <button type="button" class="card${sel ? " is-selected" : ""}" data-id="${p.id}" aria-current="${sel ? "true" : "false"}">
          <span class="card__img">
            <img src="${photo(p, 1, true)}" alt="${esc(p.name)}" loading="lazy" width="104" height="104">
            <span class="num" aria-hidden="true">${p.id}</span>
          </span>
          <span class="card__body">
            <span class="card__title"><span class="sr-num">${p.id}. </span>${esc(p.name)}</span>
            <span class="card__type">${esc(p.type)}</span>
            <span class="card__budget${free ? " is-free" : ""}">${icon(free ? "tag" : "wallet")}${esc(p.budget.label)}</span>
            <span class="card__desc">${esc(p.shortDescription)}</span>
            <span class="card__feats">${featBadge("wifi", p.wifi.status)}${featBadge("power", p.power.status)}${featBadge("noise", p.noise.level)}</span>
          </span>
        </button>
      </li>`;
  }

  function renderList() {
    state.visible = sorted(PLACES.filter(matches));
    el.list.innerHTML = state.visible.map(cardHTML).join("");
    const n = state.visible.length, total = PLACES.length;
    el.count.innerHTML = n === total && !filtersActive()
      ? `<strong>${total}</strong> places`
      : `Showing <strong>${n}</strong> of ${total} places`;
    el.empty.hidden = n !== 0;
    el.reset.disabled = !filtersActive();
    el.searchClear.hidden = state.query === "";
  }

  // hide the screen-reader number visually but keep it for assistive tech
  const srStyle = document.createElement("style");
  srStyle.textContent = ".sr-num{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}";
  document.head.appendChild(srStyle);

  /* ---------- Detail rendering ---------- */
  function fact(iconName, label, pillHTML, bodyHTML, wide) {
    return `
      <div class="fact${wide ? " fact--wide" : ""}">
        <div class="fact__head">
          <span class="fact__label">${icon(iconName)}${esc(label)}</span>
          ${pillHTML || ""}
        </div>
        ${bodyHTML}
      </div>`;
  }

  const listOrNC = (items) => (items && items.length)
    ? `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
    : `<p>${pill("unknown", NC)}</p>`;

  function promotionsHTML(items) {
    if (!items || !items.length) return `<p>${pill("unknown", NC)}</p>`;
    // A line ending with ":" introduces the indented items that follow it.
    let html = "<ul>", open = false;
    items.forEach((t, i) => {
      const isIntro = /:\s*$/.test(t);
      if (isIntro) { html += `<li>${esc(t)}<ul class="sub">`; open = true; return; }
      const isSubItem = open && /^\d+%|^\d/.test(t);
      if (open && !isSubItem) { html += "</ul></li>"; open = false; }
      html += `<li>${esc(t)}</li>`;
      if (open && i === items.length - 1) { html += "</ul></li>"; open = false; }
    });
    if (open) html += "</ul></li>";
    return html + "</ul>";
  }

  function renderDetail(p) {
    const idx = state.visible.findIndex((x) => x.id === p.id);
    const nav = idx >= 0 ? state.visible : sorted(PLACES);
    const pos = nav.findIndex((x) => x.id === p.id);
    const prev = nav[pos - 1], next = nav[pos + 1];

    const w = statusOf(p.wifi.status), pw = statusOf(p.power.status), nz = noiseOf(p.noise.level);
    const budgetPill = p.budget.free ? pill("free", p.budget.freeLabel || "Free") : "";
    const hoursKnown = p.hours && p.hours.status === "known" && p.hours.lines.length;

    const thumbs = Array.from({ length: p.photos }, (_, i) => i + 1).map((n) => `
      <button type="button" data-photo="${n - 1}" aria-label="Open photo ${n} of ${p.photos}">
        <img src="${photo(p, n, true)}" alt="" loading="lazy" width="66" height="66">
      </button>`).join("");

    el.detail.innerHTML = `
      <div class="detail__top">
        <button type="button" class="icon-btn" data-action="back">${icon("left")}<span>All places</span></button>
        <div class="detail__pager">
          <button type="button" class="icon-btn" data-action="prev" ${prev ? `data-id="${prev.id}"` : "disabled"} aria-label="Previous place">${icon("left")}</button>
          <span>${pos + 1} / ${nav.length}</span>
          <button type="button" class="icon-btn" data-action="next" ${next ? `data-id="${next.id}"` : "disabled"} aria-label="Next place">${icon("right")}</button>
        </div>
      </div>

      <div class="hero">
        <button type="button" data-photo="0" aria-label="Open photo gallery for ${esc(p.name)}">
          <img src="${photo(p, 1)}" alt="${esc(p.name)}: main photo" width="640" height="480">
        </button>
        <span class="hero__count">${icon("images")}${p.photos} photo${p.photos === 1 ? "" : "s"}</span>
      </div>
      ${p.photos > 1 ? `<div class="thumbs" aria-label="Photo gallery">${thumbs}</div>` : ""}

      <div class="detail__head">
        <div class="detail__kicker"><span class="num">${p.id}</span>${esc(p.type)}</div>
        <h2 id="detailTitle" tabindex="-1">${esc(p.name)}</h2>
        <ul class="addr">${(p.addresses && p.addresses.length ? p.addresses : [NC]).map((a) => `<li>${icon("pin")}<span>${esc(a)}</span></li>`).join("")}</ul>
      </div>

      <div class="actions">
        <a class="btn btn--primary" href="${mapUrl.directions(p)}" target="_blank" rel="noopener">${icon("nav")}Directions</a>
        <a class="btn" href="${mapUrl.open(p)}" target="_blank" rel="noopener">${icon("external")}Open in Google Maps</a>
        <button type="button" class="btn btn--map" data-action="showmap">${icon("map")}Show on map</button>
      </div>

      <div class="facts">
        ${fact("wallet", "Student budget", budgetPill, `<p>${esc(p.budget.text || NC)}</p>`, true)}
        ${fact("wifi", "Wi-Fi", pill(w.cls, w.label), p.wifi.text && p.wifi.text !== NC + "." ? `<p>${esc(p.wifi.text)}</p>` : "")}
        ${fact("plug", "Power outlets", pill(pw.cls, pw.label), p.power.text && p.power.text !== NC + "." ? `<p>${esc(p.power.text)}</p>` : "")}
        ${fact("volume", "Noise level", pill(nz.cls, nz.label), p.noise.text ? `<p>${esc(p.noise.text)}</p>` : "")}
        ${fact("users", "Crowd levels", p.crowd ? "" : pill("unknown", NC), p.crowd ? `<p>${esc(p.crowd)}</p>` : "")}
        ${fact("clock", "Opening hours", hoursKnown ? "" : pill("unknown", NC), hoursKnown ? (p.hours.lines.length === 1 ? `<p>${esc(p.hours.lines[0])}</p>` : `<ul>${p.hours.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`) : "", true)}
      </div>

      <section class="section">
        <h3>${icon("book")}Study / work environment</h3>
        ${p.environment ? `<p>${esc(p.environment)}</p>` : `<p>${pill("unknown", NC)}</p>`}
      </section>

      <section class="section">
        <h3>${icon("gift")}Discounts &amp; promotions</h3>
        ${promotionsHTML(p.promotions)}
      </section>

      ${Array.isArray(p.additional) && p.additional.length === 0 ? "" : `
      <section class="section">
        <h3>${icon("info")}Additional information</h3>
        ${listOrNC(p.additional)}
      </section>`}

      <p class="detail__end">Information from first-hand student research. Details can change, so check with the venue before a long study session.</p>
    `;
  }

  /* ---------- Selection, detail open/close ---------- */
  function updateMapForSelection() {
    const p = byId(state.selectedId);
    if (p) {
      setMapSrc(mapUrl.place(p));
      el.allBtn.classList.remove("is-active");
      el.mapSelected.hidden = false;
      el.mapSelected.innerHTML = `
        <span class="num">${p.id}</span>
        <span class="map-selected__txt"><strong>${esc(p.name)}</strong><small>${esc((p.addresses && p.addresses[0]) || "")}</small></span>
        <a class="btn btn--primary btn--dir" href="${mapUrl.directions(p)}" target="_blank" rel="noopener">${icon("nav")}Directions</a>
        <button type="button" class="btn btn--details" data-action="details">Details</button>`;
      el.mapHint.hidden = true;
    } else {
      setMapSrc(mapUrl.overview());
      el.allBtn.classList.add("is-active");
      el.mapSelected.hidden = true;
      el.mapSelected.innerHTML = "";
      showOverviewHint();
    }
  }

  function showOverviewHint() {
    if (state.hintDismissed) { el.mapHint.hidden = true; return; }
    const msg = CONFIG.myMapsId
      ? "Numbers on the map match the list. Select a place in the list to see its details."
      : "Select a place from the list to show it on the map.";
    el.mapHint.innerHTML = `${icon("info")}<span>${msg}</span><button type="button" data-action="dismiss-hint">OK</button>`;
    el.mapHint.hidden = false;
  }

  function markSelectedCard() {
    el.list.querySelectorAll(".card").forEach((c) => {
      const on = Number(c.dataset.id) === state.selectedId;
      c.classList.toggle("is-selected", on);
      c.setAttribute("aria-current", on ? "true" : "false");
    });
  }

  /** Select a place and open its detail panel. push=false when restoring from URL. */
  function openPlace(id, push) {
    const p = byId(id);
    if (!p) return;
    state.selectedId = p.id;
    state.detailOpen = true;
    renderDetail(p);
    el.detail.hidden = false;
    el.detail.scrollTop = 0;
    document.body.classList.add("detail-open");
    markSelectedCard();
    updateMapForSelection();
    document.title = `${p.name} | StudySpot Tashkent`;
    const hash = "#" + p.slug;
    if (push && location.hash !== hash) history.pushState({ place: p.slug }, "", hash);
    else if (!push) history.replaceState({ place: p.slug }, "", hash);
    requestAnimationFrame(() => { const h = $("#detailTitle"); if (h) h.focus({ preventScroll: true }); });
  }

  /** Hide the detail panel; the place stays selected on the map. */
  function hideDetail() {
    if (!state.detailOpen) return;
    state.detailOpen = false;
    el.detail.hidden = true;
    el.detail.innerHTML = "";
    document.body.classList.remove("detail-open");
    document.title = "StudySpot Tashkent | Places to study, work & read";
    const card = el.list.querySelector(`.card[data-id="${state.selectedId}"]`);
    if (card) {
      card.scrollIntoView({ block: "nearest" });
      if (!isMobile()) card.focus({ preventScroll: true });
    }
  }

  /** Close via UI: go back in history if we pushed the entry, otherwise just clear the hash. */
  function closeDetail(after) {
    if (history.state && history.state.place && history.length > 1 && pushedThisSession) {
      pendingAfterClose = after || null;
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      hideDetail();
      if (after) after();
    }
  }

  function showAll() {
    state.selectedId = null;
    if (state.detailOpen) closeDetail();
    markSelectedCard();
    updateMapForSelection();
  }

  const isMobile = () => window.matchMedia("(max-width: 860px)").matches;
  let pushedThisSession = false;
  let pendingAfterClose = null;

  window.addEventListener("popstate", () => {
    const slug = decodeURIComponent(location.hash.replace(/^#/, ""));
    const p = bySlug(slug);
    if (p) {
      openPlace(p.id, false);
    } else {
      hideDetail();
      if (pendingAfterClose) { const fn = pendingAfterClose; pendingAfterClose = null; fn(); }
    }
  });

  /* ---------- Lightbox ---------- */
  function openLightbox(p, index) {
    state.lightbox = { place: p, index };
    updateLightbox();
    el.lb.hidden = false;
    document.body.style.overflow = "hidden";
    el.lbClose.focus();
  }
  function updateLightbox() {
    const { place: p, index } = state.lightbox;
    el.lbImg.src = photo(p, index + 1);
    el.lbImg.alt = `${p.name}: photo ${index + 1} of ${p.photos}`;
    el.lbCaption.textContent = `${p.name} · ${index + 1} / ${p.photos}`;
    el.lbPrev.hidden = el.lbNext.hidden = p.photos < 2;
  }
  function stepLightbox(d) {
    const p = state.lightbox.place;
    state.lightbox.index = (state.lightbox.index + d + p.photos) % p.photos;
    updateLightbox();
  }
  function closeLightbox() {
    el.lb.hidden = true;
    document.body.style.overflow = "";
    el.lbImg.removeAttribute("src");
  }

  /* ---------- Events ---------- */
  el.list.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    pushedThisSession = true;
    openPlace(Number(card.dataset.id), true);
  });

  el.detail.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action], [data-photo]");
    if (!t) return;
    if (t.hasAttribute("data-photo")) { openLightbox(byId(state.selectedId), Number(t.dataset.photo)); return; }
    const a = t.dataset.action;
    if (a === "back") closeDetail();
    else if ((a === "prev" || a === "next") && t.dataset.id) {
      // replace (not push) so Back still returns to the list
      const p = byId(Number(t.dataset.id));
      state.selectedId = p.id; renderDetail(p); el.detail.scrollTop = 0;
      markSelectedCard(); updateMapForSelection();
      history.replaceState({ place: p.slug }, "", "#" + p.slug);
      document.title = `${p.name} | StudySpot Tashkent`;
    }
    else if (a === "showmap") closeDetail(() => requestAnimationFrame(() => el.mapArea.scrollIntoView({ block: "start" })));
  });

  el.mapArea.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]");
    if (!t) return;
    if (t.dataset.action === "details" && state.selectedId) { pushedThisSession = true; openPlace(state.selectedId, true); }
    if (t.dataset.action === "dismiss-hint") { state.hintDismissed = true; el.mapHint.hidden = true; }
  });

  el.allBtn.addEventListener("click", showAll);
  el.homeLink.addEventListener("click", (e) => { e.preventDefault(); showAll(); resetFilters(); el.listView.scrollTop = 0; window.scrollTo(0, 0); });
  el.mapInfoBtn.addEventListener("click", () => {
    if (typeof el.mapInfo.showModal === "function") el.mapInfo.showModal();
    else el.mapInfo.setAttribute("open", "");
  });

  // Search (debounced)
  let searchTimer;
  el.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.query = el.search.value.trim(); renderList(); }, 120);
  });
  el.search.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && state.visible.length === 1) { pushedThisSession = true; openPlace(state.visible[0].id, true); }
  });
  el.searchClear.addEventListener("click", () => { el.search.value = ""; state.query = ""; renderList(); el.search.focus(); });

  el.chips.forEach((chip) => chip.addEventListener("click", () => {
    const key = chip.dataset.filter;
    state.filters[key] = !state.filters[key];
    chip.setAttribute("aria-pressed", String(state.filters[key]));
    renderList();
  }));
  el.budget.addEventListener("change", () => { state.budget = el.budget.value; renderList(); });
  el.sort.addEventListener("change", () => { state.sort = el.sort.value; renderList(); });

  function resetFilters() {
    state.query = ""; el.search.value = "";
    Object.keys(state.filters).forEach((k) => (state.filters[k] = false));
    el.chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
    state.budget = "all"; el.budget.value = "all";
    state.sort = "default"; el.sort.value = "default";
    renderList();
  }
  el.reset.addEventListener("click", resetFilters);
  el.emptyReset.addEventListener("click", resetFilters);

  // Lightbox controls
  el.lbClose.addEventListener("click", closeLightbox);
  el.lbPrev.addEventListener("click", () => stepLightbox(-1));
  el.lbNext.addEventListener("click", () => stepLightbox(1));
  el.lb.addEventListener("click", (e) => { if (e.target === el.lb) closeLightbox(); });
  let touchX = null;
  el.lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  el.lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
    touchX = null;
  });

  document.addEventListener("keydown", (e) => {
    if (!el.lb.hidden) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if (e.key === "Escape" && state.detailOpen && !(el.mapInfo.open)) closeDetail();
    if (e.key === "/" && document.activeElement !== el.search && !state.detailOpen) { e.preventDefault(); el.search.focus(); }
  });

  /* ---------- Init ---------- */
  renderList();
  const initial = bySlug(decodeURIComponent(location.hash.replace(/^#/, "")));
  if (initial) openPlace(initial.id, false);
  else updateMapForSelection();

  // Expose for quick debugging in the console
  window.StudySpot = { state, PLACES, openPlace, showAll, resetFilters };
})();
