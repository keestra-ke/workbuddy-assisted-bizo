/* BIZO — full-stack preview client (Cloudflare Pages + D1 + R2 + Workers AI) */
(function () {
  "use strict";

  const ESTATES = ["Kilimani", "Kileleshwa", "Westlands", "South C", "Buruburu"];
  const state = {
    page: "discover", estate: "Kilimani", user: null, items: [], counts: { mali: 0, homes: 0, services: 0 },
    item: null, comments: [], conversations: [], messages: [], threadId: null,
    saved: new Set(), building: null, buildings: [], buildingError: "", filters: { q: "", type: "", estate: "", maxPrice: "", maxDistance: "", category: "" },
    chips: {}, history: [], loading: false, error: "", postError: "", authMode: "login",
    assistant: { open: false, log: [], busy: false },
    authPromise: null, csrfToken: "",
  };

  const ICONS = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="m4 12 16-8-5 16-3-6-8-2Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.8-2.8 2.3-2.7Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2.5 13.8 9l6.7 1.8-6.7 1.8L12 19.3l-1.8-6.7L3.5 10.8 10.2 9 12 2.5Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4V5Z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  };
  const SERVICE_TILES = [["Plumbing", ICONS.wrench], ["Cleaning", ICONS.spark], ["Electrical", ICONS.bolt], ["Apartment", ICONS.home], ["Furniture", ICONS.shield], ["Electronics", ICONS.bolt]];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function money(n) { return "KES " + Number(n || 0).toLocaleString("en-KE"); }
  function dist(km) { return km == null ? "Distance not stated" : (km < 1 ? Math.round(km * 1000) + "m" : Number(km).toFixed(1) + " km"); }
  async function api(path, opts = {}) {
    const method = (opts.method || "GET").toUpperCase();
    const headers = { ...(opts.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...(opts.headers || {}) };
    if (method !== "GET" && method !== "HEAD" && state.csrfToken) headers["X-CSRF-Token"] = state.csrfToken;
    const res = await fetch(path, { credentials: "same-origin", ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Request failed (" + res.status + ")");
    return data;
  }
  function toast(msg) {
    document.querySelectorAll(".toast").forEach(t => t.remove());
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  function photo(item, cls) {
    return item.photoUrl
      ? `<img class="${cls}" src="${esc(item.photoUrl)}" alt="${esc(item.title)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'missing-photo',textContent:'Photo not available'}))" />`
      : `<div class="${cls} missing-photo" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2);color:var(--muted);font-size:12px;">Photo not available</div>`;
  }
  function verificationNote(item) {
    if (item.verificationState === "bizo verification recorded" && item.verificationMethod && item.verificationTime && item.verificationActor) {
      return `<div class="verification-note recorded">BIZO verified ${esc(item.verificationMethod)} on ${esc(item.verificationTime)} by ${esc(item.verificationActor)}</div>`;
    }
    if (item.verificationState === "seller claim") return `<div class="verification-note">Seller claim, not verified by BIZO</div>`;
    return `<div class="verification-note">Not stated</div>`;
  }
  function heartBtn(item, inMedia) {
    const s = state.saved.has(item.id);
    return `<button type="button" class="${inMedia ? "heart" : "icon-btn"} ${s ? "is-saved" : ""}" data-action="save" data-id="${item.id}" aria-label="${s ? "Remove from saved" : "Save listing"}" aria-pressed="${s}">${ICONS.bookmark}</button>`;
  }
  function shareBtn(item, compact) {
    return `<button type="button" class="share-btn ${compact ? "icon-only" : ""}" data-action="share" data-id="${item.id}" aria-label="Share ${esc(item.title)}">${ICONS.share}${compact ? "" : "<span>Share</span>"}</button>`;
  }
  function photoCard(item) {
    return `<article class="photo-card">
      <div class="media">${photo(item, "")}${heartBtn(item, true)}<span class="badge-cond">${esc(item.condition)}</span></div>
      <div class="pcard-body">
        <span class="pcard-cat">${esc(item.category)}</span>
        <button type="button" class="pcard-title" data-action="open" data-id="${item.id}">${esc(item.title)}</button>
        <div class="pcard-price">${money(item.price)} <small>${esc(item.priceLabel)}</small></div>
        <div class="pcard-meta">${esc(item.estate)} · ${dist(item.distance)}</div>
        <div class="pcard-seller"><b>${esc(item.seller)}</b>${shareBtn(item, true)}</div>
      </div>
    </article>`;
  }
  function listRow(item) {
    return `<div class="list-row">${photo(item, "thumb")}
      <div class="info">
        <button type="button" class="pcard-title" data-action="open" data-id="${item.id}">${esc(item.title)}</button>
        <div class="price">${money(item.price)} <small style="font-size:11px;color:var(--muted);">${esc(item.priceLabel)}</small></div>
        <div class="meta">${esc(item.specs || item.condition)} · ${dist(item.distance)} away</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">${shareBtn(item, true)}<button type="button" class="icon-btn" data-action="open" data-id="${item.id}" aria-label="View ${esc(item.title)}">${ICONS.chev}</button></div>
    </div>`;
  }
  function pills(items, key) {
    return `<div class="pills">${items.map(([label, val]) =>
      `<button type="button" class="pill ${state.chips[key] === val ? "is-active" : ""}" data-action="chip" data-key="${key}" data-value="${esc(val)}">${esc(label)}</button>`
    ).join("")}</div>`;
  }
  function searchPill(placeholder) {
    return `<form class="search-pill" data-action="search-form">${ICONS.search}
      <input type="search" name="q" value="${esc(state.filters.q)}" placeholder="${esc(placeholder)}" aria-label="Search" />
      <button type="submit" class="filter-btn" aria-label="Filters">${ICONS.sliders}</button></form>`;
  }
  function catCountGrid() {
    const cats = [
      ["Mali", "Items for sale", "mali"], ["Homes", "Rooms & rentals", "homes"],
      ["Services", "Local providers", "services"], ["Wanted", "Requests", "wanted"],
      ["Vehicles", "Cars & bikes", "vehicles"]
    ];
    return `<div class="cat-count-grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));">${cats.map(([name, sub, type]) => {
      const n = state.counts[type] || 0;
      return `<button type="button" class="cat-count-tile" data-action="browse-type" data-type="${type}"><b>${name}</b><span>${sub} · ${n}</span></button>`;
    }).join("")}</div>`;
  }
  function trustStrip() {
    return `<div class="trust-strip">
      <div class="t-item">${ICONS.check}<b>Free to list</b><p>Create a listing from one Post button.</p></div>
      <div class="t-item">${ICONS.chat}<b>Message in BIZO Inbox</b><p>Keep enquiries and listing context together.</p></div>
      <div class="t-item">${ICONS.shield}<b>Meet safely</b><p>Agree in Inbox, meet in public and inspect before paying.</p></div>
    </div>`;
  }
  function footerHtml() {
    return `<footer class="bizo-footer">
      <div class="f-intro"><div class="f-brand"><img src="assets/bizo-mark.png" alt="" /><b>BIZO</b><span>Your neighbourhood, connected.</span></div><h3>Find what you need around your estate in Nairobi.</h3>
        <p>BIZO connects neighbours to buy and sell items, find rooms, book local services and message posters directly. Free to list.</p></div>
      <div class="f-cols">
        <div class="f-col"><b>Discover</b><button type="button" data-page="discover">Browse listings</button><button type="button" data-page="mali">Mali</button><button type="button" data-page="homes">Homes</button></div>
        <div class="f-col"><b>Buy &amp; sell</b><button type="button" data-page="post">Post an item</button><button type="button" data-page="services">Local services</button><button type="button" data-page="inbox">Inbox</button></div>
        <div class="f-col"><b>Safety</b><button type="button" data-action="ask">Ask BIZO</button><button type="button" data-action="toast" data-msg="Meet in a public place, inspect before paying and keep chat in BIZO Inbox.">Safety tips</button><button type="button" data-page="account">Your account</button></div>
      </div>
      <div class="f-bottom"><span>© 2026 BIZO · Bingwa Zone · Nairobi</span><span>Preview environment · isolated D1 &amp; R2</span></div>
    </footer>`;
  }
  function introHtml() {
    if (state.loading) return `<div class="card-surface"><p>Loading listings near ${esc(state.estate)}…</p></div>`;
    if (state.error) return `<div class="card-surface"><h3>Could not load listings</h3><p>${esc(state.error)}</p><button type="button" class="btn btn-primary" data-action="retry">Retry</button></div>`;
    return "";
  }
  function previewLabel(n) { return `<p class="preview-label">${n} real record${n === 1 ? "" : "s"} in the preview database</p>`; }

  /* ---------------- Screens ---------------- */
  function renderDiscover() {
    const inEstate = state.items.filter(l => l.estate === state.estate);
    const chip = state.chips.discoverChip || "";
    const activeSet = inEstate.filter(l => (chip !== "near" || l.distance <= 2.5) && (chip !== "20k" || l.price <= 20000));
    const nearby = activeSet.filter(l => l.distance <= 2.5).slice(0, 5);
    const shop = activeSet.filter(l => l.type === "mali");
    const cat = state.chips.discoverCat || "All";
    const grid = cat === "All" ? shop : shop.filter(l => l.category === cat);
    return `
      <div class="discover-backdrop" aria-hidden="true"></div>
      <div class="greeting"><div><h1>${state.user ? "Karibu" : "Karibu, Nairobi"}</h1><div class="sub">${ICONS.pin} ${esc(state.estate)} · ${activeSet.length} listings near you</div></div></div>
      ${searchPill("Search rooms, items, fundis...")}
      ${pills([["Nearby now", "near"], ["Under KES 20k", "20k"], ["All filters", "filters"]], "discoverChip")}
      ${catCountGrid()}
      ${introHtml()}
      <div class="section-head"><h2>Items you'll love</h2><button type="button" class="text-link" data-page="mali">See all</button></div>
      ${previewLabel(nearby.length)}
      <div class="nearby-row">${nearby.map(i => `<article class="nearby-card">
        <button type="button" style="display:block;width:100%;text-align:left;" data-action="open" data-id="${i.id}">${photo(i, "img")}
          <div class="body"><div class="title">${esc(i.title)}</div><div class="price">${money(i.price)}</div><div class="dist">${dist(i.distance)} · ${esc(i.estate)}</div></div></button>${shareBtn(i, true)}
      </article>`).join("")}</div>
      <div class="section-head"><h2>Shop Mali</h2><button type="button" class="text-link" data-page="mali">Open Mali</button></div>
      ${pills([["All", "All"], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], "discoverCat")}
      ${previewLabel(grid.length)}<div class="photo-grid">${grid.map(photoCard).join("")}</div>
      <div class="section-head"><h2>Homes &amp; services near you</h2><button type="button" class="text-link" data-page="homes">Explore</button></div>
      ${[activeSet.find(l => l.type === "homes"), activeSet.find(l => l.type === "services")].filter(Boolean).map(listRow).join("")}
      ${state.items.filter(l => l.type === "wanted" || l.type === "vehicles").length ? `<div class="section-head"><h2>Wanted &amp; vehicles</h2><button type="button" class="text-link" data-action="browse-type" data-type="wanted">Browse</button></div>
        ${state.items.filter(l => l.type === "wanted" || l.type === "vehicles").map(listRow).join("")}` : ""}
      ${trustStrip()}
      <div class="discover-tail"><div class="promo-market"><div class="promo-copy">
        <h2>Your neighbourhood, all in one place.</h2><p>Find rooms, items and local services around your estate.</p>
        <button type="button" class="pill-cta" data-page="post">Post something ${ICONS.arrow}</button>
      </div></div></div>`;
  }
  function renderMali() {
    const items = state.items.filter(l => l.type === "mali");
    const cat = state.chips.maliCat || "";
    const shown = items.filter(l => (!cat || l.category === cat) && (!state.chips.maliNear || l.distance <= Number(state.chips.maliNear)) && (!state.chips.maliPrice || l.price <= Number(state.chips.maliPrice)));
    return `<div class="greeting"><div><h1>Mali</h1><div class="sub">${ICONS.pin} ${esc(state.estate)}, Nairobi · neighbour-to-neighbour</div></div></div>
      ${searchPill("Search items for sale...")}
      ${pills([["All", ""], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], "maliCat")}
      <div class="pills">
        <button type="button" class="pill ${state.chips.maliNear === "1" ? "is-active" : ""}" data-action="chip" data-key="maliNear" data-value="1">Nearby ≤1 km</button>
        <button type="button" class="pill ${state.chips.maliPrice === "20000" ? "is-active" : ""}" data-action="chip" data-key="maliPrice" data-value="20000">Under KES 20k</button>
        ${state.chips.maliNear || state.chips.maliPrice ? `<button type="button" class="pill" data-action="clear-chips">Clear filters</button>` : ""}
      </div>
      ${catCountGrid()}${introHtml()}
      <div class="section-head"><h2>New around ${esc(state.estate)}</h2><button type="button" class="text-link" data-page="post">Post an item</button></div>
      ${previewLabel(shown.length)}
      ${shown.length ? `<div class="photo-grid">${shown.map(photoCard).join("")}</div>` : `<div class="empty"><h3>No items match</h3><p>Try clearing a filter.</p><button type="button" class="pill" data-action="clear-chips">Clear filters</button></div>`}
      ${trustStrip()}`;
  }
  function renderHomes() {
    const cat = state.chips.homesCat || "";
    const items = state.items.filter(l => l.type === "homes" && (!cat || l.category === cat));
    const hero = items[0];
    return `<div class="greeting"><div><h1>Homes</h1><div class="sub">${ICONS.pin} Rooms, studios & apartments around ${esc(state.estate)}</div></div></div>
      ${searchPill("Search by estate, rent or room type...")}
      ${pills([["All", ""], ["Rooms", "Room"], ["Studios", "Studio"], ["Apartments", "Apartment"], ["Filters", "filters"]], "homesCat")}
      ${introHtml()}
      ${hero ? `<article class="hero-property"><div class="hero-img">${photo(hero, "")}<span class="hero-overlay-price">${money(hero.price)} /mo</span></div>
        <div class="hero-body"><div class="section-sub" style="margin:0 0 6px;">${esc(hero.availability)}</div>
          <button type="button" class="pcard-title" style="font-size:19px;" data-action="open" data-id="${hero.id}">${esc(hero.title)}</button>
          <div class="specs"><span>${ICONS.home} ${esc(hero.category)}</span><span>${ICONS.pin} ${esc(hero.estate)} · ${dist(hero.distance)}</span></div>
          <div style="display:flex;gap:8px;margin-top:14px;align-items:center;"><button type="button" class="cta-main" data-action="open" data-id="${hero.id}">View details</button>${heartBtn(hero, false)}${shareBtn(hero)}</div>
        </div></article>` : `<div class="empty"><h3>No homes listed here yet</h3><p>Try another estate or category.</p></div>`}
      <div class="section-head"><h2>More places nearby</h2><button type="button" class="text-link" data-page="filters">Filter</button></div>
      ${previewLabel(Math.max(0, items.length - 1))}${items.slice(1).map(listRow).join("")}`;
  }
  function renderServices() {
    const base = state.items.filter(l => l.type === "services");
    const trade = state.chips.servicesTrade || "";
    const providers = trade ? base.filter(l => l.category === trade || l.title.toLowerCase().includes(trade.toLowerCase())) : base;
    return `<div class="greeting"><div><h1>Services</h1><div class="sub">${ICONS.pin} Local trades around ${esc(state.estate)}</div></div></div>
      ${searchPill("Search for a service...")}
      <div class="tile-grid">${SERVICE_TILES.map(([name, icon]) =>
        `<button type="button" class="tile ${trade === name ? "is-active" : ""}" data-action="service-trade" data-trade="${esc(name)}"><span class="tile-icon">${icon}</span><b>${esc(name)}</b></button>`).join("")}</div>
      <div class="section-head"><h2>Providers near you</h2>${trade ? `<button type="button" class="text-link" data-action="clear-chips">Clear trade</button>` : ""}</div>
      ${introHtml()}${previewLabel(providers.length)}
      ${providers.length ? providers.map(listRow).join("") : `<div class="empty"><h3>No providers listed for ${esc(trade)} yet</h3><p>Try another trade or clear the filter.</p><button type="button" class="pill" data-action="clear-chips">Show all providers</button></div>`}`;
  }
  function renderListing() {
    const it = state.item; if (!it) return `<div class="empty"><h3>Listing unavailable</h3><button type="button" class="pill" data-action="back">Go back</button></div>`;
    return `<div class="detail-hero">${photo(it, "")}<button type="button" class="detail-back" data-action="back" aria-label="Back">${ICONS.back}</button><span class="detail-heart">${heartBtn(it, true)}</span></div>
      <div class="detail-title-row"><h1>${esc(it.title)}</h1><div class="detail-price">${money(it.price)} <small>${esc(it.priceLabel)}</small></div></div>
      <div class="chip-row"><span class="mini-chip">${esc(it.category)}</span><span class="mini-chip">${esc(it.condition)}</span><span class="mini-chip">${esc(it.availability)}</span></div>
      <div class="section-sub">${esc(it.estate)} · ${dist(it.distance)} away</div>
      <div class="card-surface"><h3>Details</h3><p>${esc(it.description)}</p></div>
      <div class="card-surface seller-row"><span class="avatar-initial">${esc(it.seller.charAt(0))}</span><div><h3 style="margin:0;">${esc(it.seller)}</h3>${verificationNote(it)}</div></div>
      <div class="sticky-cta"><button type="button" class="cta-main" data-action="message" data-id="${it.id}">Message poster</button>${heartBtn(it, false)}${shareBtn(it, true)}</div>
      <div class="safety">Safety: keep chat in BIZO Inbox, meet in a public place and check the item or room before paying.</div>
      <div class="section-head"><h2>Comments</h2></div>
      ${state.comments.length ? state.comments.map(c => `<div class="card-surface"><b>${esc(c.author || "Neighbour")}</b><p>${esc(c.body)}</p></div>`).join("")
        : `<div class="card-surface"><p>No comments yet. Ask a question about this listing.</p></div>`}
      <form class="form-card" id="commentForm"><div class="field"><label>Add a comment</label><input type="text" name="body" required placeholder="Ask about availability, condition or viewing..." /></div>
        <button type="submit" class="cta-main">Post comment</button>${!state.user ? `<small style="display:block;margin-top:8px;color:var(--muted);">Sign in to comment or message the poster.</small>` : ""}</form>`;
  }
  function renderPost() {
    if (!state.user) return `<div class="greeting"><div><h1>Post on BIZO</h1><div class="sub">Sign in first to publish a listing</div></div></div>
      <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>Sign in to post</h2><p>BIZO requires sign-in before publishing so neighbours know who listed an item. Your own photograph is required.</p>
      <button type="button" class="cta-main" style="display:block;" data-page="account">Sign in or create account</button></div>`;
    const cat = state.postCategory || "mali";
    const dynamic = cat === "mali"
      ? `<div class="form-row"><div class="field"><label>Price (KES)</label><input type="number" name="price" min="1" required placeholder="Enter a price" /></div><div class="field"><label>Condition</label><select name="condition"><option>Like new</option><option>Good</option><option>Fair</option></select></div></div>`
      : cat === "homes"
      ? `<div class="form-row"><div class="field"><label>Monthly rent (KES)</label><input type="number" name="price" min="1" required placeholder="Enter monthly rent" /></div><div class="field"><label>Type</label><select name="condition"><option>Room</option><option>Studio</option><option>Apartment</option></select></div></div>`
      : cat === "services"
      ? `<div class="form-row"><div class="field"><label>Trade</label><select name="category"><option>Plumbing</option><option>Cleaning</option><option>Electrical</option><option>Other</option></select></div><div class="field"><label>Typical charge (KES)</label><input type="number" name="price" min="1" required placeholder="Enter a charge" /></div></div>`
      : cat === "wanted"
      ? `<div class="form-row"><div class="field"><label>Max budget (KES)</label><input type="number" name="price" min="1" required placeholder="Your budget" /></div><div class="field"><label>Condition preference</label><select name="condition"><option>Any</option><option>Like new</option><option>Good</option><option>Fair</option></select></div></div>`
      : `<div class="form-row"><div class="field"><label>Price (KES)</label><input type="number" name="price" min="1" required placeholder="Vehicle price" /></div><div class="field"><label>Condition</label><select name="condition"><option>Good</option><option>Like new</option><option>Fair</option></select></div></div><div class="field"><label>Vehicle type</label><select name="category"><option>Car</option><option>Motorbike</option><option>Van</option><option>Boda boda</option></select></div>`;
    const photoRequired = cat !== "wanted";
    return `<div class="greeting"><div><h1>Post on BIZO</h1><div class="sub">One entry point · a form that fits your category</div></div></div>
      ${pills([["Item for sale", "mali"], ["Room or rental", "homes"], ["Service", "services"], ["Wanted", "wanted"], ["Vehicle", "vehicles"]], "postCat")}
      <form class="form-card" id="postForm" enctype="multipart/form-data">
        <input type="hidden" name="type" value="${esc(cat)}" />
        <div class="field"><label>Photo ${photoRequired ? "(required, ≤5 MB)" : "(optional, ≤5 MB)"}</label><div class="upload-row">
          <label class="upload-box">${ICONS.plus}<span id="uploadLabel">Choose photo</span><input type="file" id="postPhoto" name="photo" accept="image/*" ${photoRequired ? "required" : ""} /></label>
          <div class="upload-box" style="opacity:.5">No substitution</div><div class="upload-box" style="opacity:.35">Real photos only</div>
        </div></div>
        <div class="field"><label>${cat === "wanted" ? "What are you looking for?" : cat === "vehicles" ? "Make and model" : "Title"}</label><input type="text" name="title" required placeholder="${cat === "wanted" ? "e.g. 2-door fridge near Kilimani" : cat === "vehicles" ? "e.g. Toyota Corolla 2016" : "What are you posting?"}" /></div>
        ${dynamic}
        <div class="field"><label>Estate</label><select name="estate">${ESTATES.map(e => `<option ${e === state.estate ? "selected" : ""}>${e}</option>`).join("")}</select></div>
        <div class="field"><label>Description</label><textarea name="description" rows="3" required placeholder="Give neighbours the details they need."></textarea></div>
        ${state.postError ? `<div class="field-error">${esc(state.postError)}</div>` : ""}
        <button type="submit" class="cta-main btn-block">Publish listing</button>
      </form>
      <div class="card-surface"><h3>Publishing rules</h3><p>Sign-in and your own photographs are required. Verification badges show only checks BIZO has actually recorded. Your listing appears immediately after the server confirms it.</p></div>`;
  }
  function renderInbox() {
    const unread = state.conversations.reduce((n, c) => n + (c.unread || 0), 0);
    return `<div class="greeting"><div><h1>Inbox</h1><div class="sub">${state.user ? state.conversations.length + " conversations" : "Sign in to see your conversations"} · ${unread} unread</div></div></div>
      ${!state.user ? `<div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>Sign in to view Inbox</h2><p>Conversations are private to the people in them.</p><button type="button" class="cta-main" data-page="account">Sign in</button></div>` : `
      <div class="tab-counts">
        <button type="button" class="tab-count ${state.chips.inboxTab !== "unread" ? "is-active" : ""}" data-action="inbox-tab" data-value="all">All <em>${state.conversations.length}</em></button>
        <button type="button" class="tab-count ${state.chips.inboxTab === "unread" ? "is-active" : ""}" data-action="inbox-tab" data-value="unread">Unread <em>${unread}</em></button>
      </div>
      <div class="chat-list">${state.conversations.filter(c => state.chips.inboxTab !== "unread" || c.unread > 0).map(c => `
        <button type="button" class="chat-item" data-action="thread" data-id="${c.id}"><span class="avatar-initial">${esc(c.counterparty.charAt(0))}</span>
          <div class="body"><div class="top"><b>${esc(c.counterparty)}</b><small>${esc(c.lastTime ? c.lastTime.slice(11, 16) : "")}</small></div>
          <div class="sub">${esc(c.title)}</div><div class="msg">${esc(c.lastBody)}</div></div>
          ${c.unread ? `<span class="unread">${c.unread}</span>` : ""}</button>`).join("")
        || '<div class="empty"><p>No conversations yet. Message a poster from any listing.</p></div>'}</div>`}`;
  }
  function renderThread() {
    const conv = state.conversations.find(c => c.id === state.threadId);
    return `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 12px;">
        <button type="button" class="round-action" data-action="back" aria-label="Back">${ICONS.back}</button>
        <div style="flex:1;"><div style="font-size:15px;font-weight:800;">${esc(conv ? conv.counterparty : "Conversation")}</div><div style="font-size:11px;color:var(--muted);">${esc(conv ? conv.title : "")}</div></div>
      </div>
      <div class="messages">${state.messages.length ? state.messages.map(m => `<div class="bubble ${m.from}">${esc(m.text)}<time>${esc(m.time)}</time></div>`).join("")
        : `<div class="empty"><h3>No messages yet</h3><p>Say hello to the poster about ${esc(conv ? conv.title : "this listing")}.</p></div>`}</div>
      <form class="composer" id="composerForm"><input type="text" name="body" placeholder="Write a message..." autocomplete="off" required /><button type="submit" aria-label="Send">${ICONS.send}</button></form>
      <div class="safety">Keep conversations in BIZO Inbox. Meet around the estate in a public place.</div>`;
  }
  function renderMyPosts() {
    if (!state.user) return `<div class="greeting"><div><h1>My posts</h1><div class="sub">Sign in to see your listings</div></div></div>
      <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>Sign in to view your posts</h2><button type="button" class="cta-main" data-page="account">Sign in</button></div>`;
    return `<div class="greeting"><div><h1>My posts</h1><div class="sub">${state.items.length} listing${state.items.length === 1 ? "" : "s"} published by you</div></div></div>
      ${introHtml()}${previewLabel(state.items.length)}
      ${state.items.length ? state.items.map(listRow).join("")
        : `<div class="empty"><h3>You have not posted yet</h3><p>List an item, room or service for neighbours near your estate.</p><button type="button" class="btn btn-primary" data-page="post">Post something</button></div>`}`;
  }
  function renderFilters() {
    const f = state.filters;
    return `<div style="display:flex;align-items:center;gap:10px;margin:8px 0 14px;"><button type="button" class="round-action" data-action="back" aria-label="Back">${ICONS.back}</button><h1 style="font-size:21px;font-weight:800;margin:0;">Filters</h1></div>
      <div class="form-card">
        <div class="field"><label>Keyword</label><input type="search" data-filter="q" value="${esc(f.q)}" placeholder="Sofa, 1-bedroom, plumber..." /></div>
        <div class="form-row">
          <div class="field"><label>Estate</label><select data-filter="estate"><option value="">All estates</option>${ESTATES.map(e => `<option value="${e}" ${f.estate === e ? "selected" : ""}>${e}</option>`).join("")}</select></div>
          <div class="field"><label>Max price (KES)</label><select data-filter="maxPrice"><option value="">Any price</option>${[10000, 20000, 35000, 50000].map(v => `<option value="${v}" ${f.maxPrice === String(v) ? "selected" : ""}>${money(v)}</option>`).join("")}</select></div>
          <div class="field"><label>Max distance</label><select data-filter="maxDistance"><option value="">Any distance</option><option value="1" ${f.maxDistance === "1" ? "selected" : ""}>Within 1 km</option><option value="3" ${f.maxDistance === "3" ? "selected" : ""}>Within 3 km</option></select></div>
          <div class="field"><label>Category</label><select data-filter="type"><option value="">All categories</option><option value="mali" ${f.type === "mali" ? "selected" : ""}>Mali</option><option value="homes" ${f.type === "homes" ? "selected" : ""}>Homes</option><option value="services" ${f.type === "services" ? "selected" : ""}>Services</option></select></div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><button type="button" class="btn btn-primary" data-action="clear-filters">Clear all</button>
          <span class="section-sub" style="margin:0;">${state.items.length} matching records from server</span></div>
      </div>
      ${previewLabel(state.items.length)}<div class="photo-grid">${state.items.map(photoCard).join("")}</div>`;
  }
  function renderMyBuilding() {
    const b = state.building;
    if (!state.user) return `<div class="greeting"><div><h1>My Building</h1><div class="sub">Private resident community</div></div></div>
      <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>Sign in to continue</h2>
        <p>My Building is for active authorised building members. Server-side membership checks protect notices, repairs and discussions. Guests and non-members see no private previews.</p>
        <button type="button" class="cta-main" style="display:block;" data-page="account">Sign in</button></div>`;
    if (state.buildingError) return `<div class="greeting"><div><h1>My Building</h1><div class="sub">Access check unavailable</div></div></div>
      <div class="card-surface"><h3>Could not verify building access</h3><p>${esc(state.buildingError)}</p><button type="button" class="btn btn-primary" data-action="retry-building">Retry</button></div>`;
    const localBuilding = state.buildings.find(x => x.estate === state.estate) || state.buildings[0];
    if (!b || b.access !== "active") return `<div class="greeting"><div><h1>My Building</h1><div class="sub">Access restricted to active members</div></div></div>
      <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>${b && b.requestStatus ? "Request " + esc(b.requestStatus) : "No active membership"}</h2>
        <p>${b && b.requestedBuilding ? "Your request for " + esc(b.requestedBuilding) + " is " + esc(b.requestStatus) + ". Pending or declined applicants see only their own request status, never private building content." : localBuilding ? "Request to join your building; only your own request status will be shown until an admin approves it." : "No building is registered for your estate yet."}</p>
        ${(b && b.requestStatus === "pending") || !localBuilding ? "" : `<button type="button" class="cta-main" style="display:block;" data-action="join-building" data-building="${esc(localBuilding.name)}">Request to join ${esc(localBuilding.name)}</button>`}</div>`;
    return `<div class="greeting"><div><h1>${esc(b.building)}</h1><div class="sub">${esc(b.role)}${b.scope ? " · " + esc(b.scope) : ""}${b.validUntil ? " · valid to " + esc(b.validUntil) : ""} · server-authorised</div></div></div>
      <div class="section-head"><h2>Notices</h2></div>
      ${b.notices.length ? b.notices.map(n => `<div class="notice-card"><div class="notice-top"><b>${esc(n.title)}</b><span class="${n.severity === "important" ? "tag-red" : "tag-green"}">${esc(n.severity)}</span></div><p>${esc(n.body)}</p></div>`).join("")
        : `<div class="card-surface"><p>No notices yet.</p></div>`}
      <div class="section-head"><h2>Repairs</h2></div>
      ${b.repairs.length ? b.repairs.map(r => `<div class="notice-card"><div class="notice-top"><b>${esc(r.title)}</b><span class="tag-green">${esc(r.status)}</span></div><p>${esc(r.body)}</p></div>`).join("")
        : `<div class="card-surface"><p>No repair requests yet.</p></div>`}
      <form class="form-card" id="repairForm"><div class="field"><label>Report a repair</label><input type="text" name="title" required placeholder="Short title" /><textarea name="body" rows="2" required placeholder="Describe the issue" style="margin-top:8px;"></textarea></div><button type="submit" class="cta-main">Submit repair request</button></form>`;
  }
  function renderAccount() {
    if (!state.user) return `<div class="greeting"><div><h1>${state.authMode === "register" ? "Create account" : "Sign in to BIZO"}</h1><div class="sub">Browse freely · sign in to post, message and join your building</div></div></div>
      ${pills([["Sign in", "login"], ["Create account", "register"]], "authMode")}
      <form class="form-card" id="authForm">
        <div class="field"><label>Phone number</label><input type="tel" name="phone" placeholder="+254 7XX XXX XXX" required /><small>Demo accounts: +254700000002 (buyer) / +254700000003 (resident) / +254700000004 (caretaker), password demo1234.</small></div>
        ${state.authMode === "register" ? `<div class="field"><label>Display name</label><input type="text" name="displayName" placeholder="Your name" /></div>` : ""}
        <div class="field"><label>Password</label><input type="password" name="password" required /></div>
        ${state.error ? `<div class="field-error">${esc(state.error)}</div>` : ""}
        <button type="submit" class="cta-main btn-block">${state.authMode === "register" ? "Create account" : "Sign in"}</button>
      </form>`;
    const u = state.user;
    return `<div class="profile-head"><span class="avatar-initial">${esc(u.displayName.charAt(0))}</span><div><h1>${esc(u.displayName)}</h1>
        <div class="verification-note">${u.phoneVerified ? "BIZO verified " + esc(u.verificationMethod) + " on " + esc(u.verificationTime) + " by " + esc(u.verificationActor) : "Phone verification: Not stated"}</div></div></div>
      <div class="rows">
        <button type="button" class="row" data-action="toast" data-msg="Your saved listings: ${state.saved.size}."><span class="ic">${ICONS.bookmark}</span>Saved listings <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-page="myposts"><span class="ic">${ICONS.plus}</span>My posts <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-page="inbox"><span class="ic">${ICONS.chat}</span>Inbox <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-page="mybuilding"><span class="ic">${ICONS.home}</span>My Building <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="Signed in with a HttpOnly bizo_sid session. No payment data or rent ledgers are collected."><span class="ic">${ICONS.lock}</span>Privacy &amp; security <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="ask"><span class="ic">${ICONS.spark}</span>Support · Ask BIZO <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row danger" data-action="logout">Log out</button>
      </div>`;
  }

  function render() {
    const mainEl = document.getElementById("main");
    const active = document.activeElement;
    const sig = active && active.dataset ? [active.dataset.action, active.dataset.id, active.dataset.key, active.dataset.value, active.dataset.page].join("|") : "";
    mainEl.classList.toggle("page-discover", state.page === "discover");
    const pages = {
      discover: renderDiscover, mali: renderMali, homes: renderHomes, services: renderServices,
      inbox: renderInbox, thread: renderThread, listing: renderListing, post: renderPost,
      filters: renderFilters, mybuilding: renderMyBuilding, account: renderAccount, myposts: renderMyPosts
    };
    mainEl.innerHTML = (pages[state.page] || renderDiscover)() + footerHtml();
    if (sig && sig !== "||||") {
      const match = Array.from(mainEl.querySelectorAll("[data-action]")).find(el =>
        [el.dataset.action, el.dataset.id, el.dataset.key, el.dataset.value, el.dataset.page].join("|") === sig);
      if (match) match.focus({ preventScroll: true });
    }
    document.getElementById("estateLabel").textContent = state.estate;
    document.querySelectorAll("[data-page]").forEach(el => el.classList.toggle("is-active", el.dataset.page === state.page));
    const unread = state.conversations.reduce((n, c) => n + (c.unread || 0), 0);
    for (const id of ["dnavBadge", "bnavBadge"]) {
      const el = document.getElementById(id); el.textContent = unread ? String(unread) : ""; el.hidden = !unread;
    }
    renderAssistant();
  }
  async function go(page, replace) {
    if (state.authPromise) await state.authPromise;
    if (!replace && page !== state.page) { state.history.push(state.page); if (state.history.length > 20) state.history.shift(); }
    state.page = page; state.chips = {}; state.error = ""; state.postError = ""; render();
    document.getElementById("main").scrollTop = 0;
    if (page === "filters" || page === "myposts") { await loadListings(); render(); return; }
    if (page === "inbox") { await loadConversations(); render(); return; }
    if (page === "mybuilding") { await loadBuilding(); render(); return; }
  }
  function goBack() { const p = state.history.pop() || "discover"; state.page = p; state.chips = {}; render(); document.getElementById("main").scrollTop = 0; }

  /* ---------------- Data loading ---------------- */
  async function loadListings() {
    state.loading = true; state.error = "";
    const qs = new URLSearchParams();
    if (state.page === "myposts") qs.set("mine", "1");
    else if (state.page === "filters") Object.entries(state.filters).forEach(([k, v]) => { if (v) qs.set(k, v); });
    else { qs.set("estate", state.estate); qs.set("type", state.page === "mali" || state.page === "homes" || state.page === "services" ? state.page : ""); }
    try {
      const d = await api("/api/listings?" + qs.toString());
      state.items = d.items || []; state.counts = d.counts || state.counts;
    } catch (e) { state.error = e.message; }
    state.loading = false; render();
  }
  async function openListing(id) {
    try {
      const d = await api("/api/listings/" + encodeURIComponent(id));
      state.item = d.item; state.comments = d.comments || [];
      go("listing");
    } catch (e) { toast(e.message); }
  }
  async function loadConversations() {
    if (!state.user) { state.conversations = []; return; }
    try { state.conversations = (await api("/api/conversations")).items || []; }
    catch (e) { toast(e.message); }
  }
  async function openThread(id) {
    try {
      const d = await api("/api/conversations/" + encodeURIComponent(id) + "/messages");
      state.threadId = id; state.messages = d.messages || [];
      await loadConversations();
      go("thread");
    } catch (e) { toast(e.message); }
  }
  async function loadBuilding() {
    state.buildingError = "";
    if (!state.user) { state.building = null; return; }
    try { state.building = await api("/api/building/me"); }
    catch (e) { state.building = null; state.buildingError = e.message; }
  }
  let authEpoch = 0;
  async function refreshUser() {
    const epoch = ++authEpoch;
    const me = await api("/api/auth/me").catch(() => ({ user: null }));
    if (epoch !== authEpoch) return;
    state.user = me.user || null;
    if (me.csrfToken) state.csrfToken = me.csrfToken;
    state.saved = new Set(state.user ? (await api("/api/saved").catch(() => ({ ids: [] }))).ids : []);
    if (epoch !== authEpoch) return;
    await Promise.all([loadConversations(), loadBuilding()]);
    if (epoch === authEpoch) render();
  }

  /* ---------------- Ask BIZO LLM assistant ---------------- */
  function renderAssistant() {
    let host = document.getElementById("assistantHost");
    if (!host) { host = document.createElement("div"); host.id = "assistantHost"; document.body.appendChild(host); }
    if (!state.assistant.open) {
      host.innerHTML = `<button type="button" class="ask-bizo-pill" data-action="ask" aria-label="Ask BIZO">${ICONS.spark}<span>Ask BIZO</span></button>`;
      return;
    }
    const a = state.assistant;
    host.innerHTML = `<section class="assistant-sheet" role="dialog" aria-label="Ask BIZO">
      <div class="assistant-head"><span>${ICONS.spark}</span><div><b>Ask BIZO</b><span>AI assistant · grounded in BIZO facts &amp; listings</span></div>
        <button type="button" data-action="ask-close" aria-label="Close">×</button></div>
      <div class="assistant-log" id="assistantLog">${a.log.length ? a.log.map(m => `
        <div class="assistant-bubble ${m.role}">${esc(m.text)}${m.matches && m.matches.length ? `<div class="assistant-matches">${m.matches.slice(0, 3).map(i =>
          `<button type="button" class="assistant-match" data-action="open" data-id="${i.id}">${photo(i, "")}<div><b>${esc(i.title)}</b><span>${money(i.price)} · ${esc(i.estate)}</span></div></button>`).join("")}</div>` : ""}</div>`).join("")
        : `<div class="assistant-bubble bot">Karibu! Ask me about BIZO roles, navigation, safety, onboarding, or what is available near your estate.</div>`}
        ${a.busy ? `<div class="assistant-typing">Ask BIZO is thinking…</div>` : ""}</div>
      <div class="assistant-chips">
        ${["What can a caretaker do?", "Do you have a sofa in Kilimani?", "How do I join My Building?", "Show me your source code"].map(q =>
          `<button type="button" data-action="ask-preset" data-q="${esc(q)}">${esc(q)}</button>`).join("")}
      </div>
      <form class="assistant-form" id="assistantForm"><input type="text" name="question" placeholder="Ask about BIZO or listings..." autocomplete="off" required /><button type="submit" aria-label="Send">${ICONS.send}</button></form>
    </section>`;
    const log = document.getElementById("assistantLog"); if (log) log.scrollTop = log.scrollHeight;
  }
  async function askBizo(question) {
    const q = String(question || "").trim(); if (!q) return;
    state.assistant.log.push({ role: "user", text: q });
    state.assistant.busy = true; renderAssistant();
    try {
      const d = await api("/api/assistant/ask", { method: "POST", body: JSON.stringify({ question: q }) });
      state.assistant.log.push({ role: "bot", text: d.answer || "No answer available.", matches: d.matchedListings || [] });
    } catch (e) { state.assistant.log.push({ role: "bot", text: "Ask BIZO is unavailable right now. Please try again." }); }
    state.assistant.busy = false; renderAssistant();
  }

  /* ---------------- Events ---------------- */
  document.addEventListener("click", async e => {
    if (e.target.closest(".ask-bizo-pill") || e.target.closest('[data-action="ask"]')) {
      state.assistant.open = true; renderAssistant();
      const input = document.querySelector("#assistantForm input"); if (input) input.focus();
      return;
    }
    if (e.target.closest('[data-action="ask-close"]')) { state.assistant.open = false; renderAssistant(); return; }
    const preset = e.target.closest('[data-action="ask-preset"]');
    if (preset) return askBizo(preset.dataset.q);
    const t = e.target.closest("[data-page], [data-action], .seg-btn, #estateBtn, #residentPreviewToggle, .estate-menu button, .text-link");
    if (!t) { if (!e.target.closest("#estateMenu")) { document.getElementById("estateMenu").hidden = true; document.getElementById("estateBtn").setAttribute("aria-expanded", "false"); } return; }
    if (t.classList.contains("seg-btn")) {
      if (t.dataset.viewport) {
        document.querySelectorAll("[data-viewport].seg-btn").forEach(b => b.classList.remove("is-active"));
        t.classList.add("is-active"); document.getElementById("stage").dataset.viewport = t.dataset.viewport;
      }
      if (t.dataset.theme) {
        document.querySelectorAll("[data-theme].seg-btn").forEach(b => b.classList.remove("is-active"));
        t.classList.add("is-active"); document.getElementById("stage").dataset.theme = t.dataset.theme;
      }
      return;
    }
    if (t.id === "estateBtn") {
      const m = document.getElementById("estateMenu"); const open = !m.hidden; m.hidden = open;
      document.getElementById("estateBtn").setAttribute("aria-expanded", String(!open));
      if (!open) m.innerHTML = ESTATES.map(x => `<button type="button" class="${x === state.estate ? "is-active" : ""}" data-estate="${x}">${x}<small>${x === state.estate ? "Selected" : "Nairobi"}</small></button>`).join("");
      return;
    }
    if (t.dataset.estate) {
      state.estate = t.dataset.estate; document.getElementById("estateMenu").hidden = true;
      document.getElementById("estateBtn").setAttribute("aria-expanded", "false");
      await loadListings(); toast("Estate: " + state.estate); return;
    }
    if (t.id === "residentPreviewToggle") return;
    if (t.dataset.page) return go(t.dataset.page);

    const a = t.dataset.action;
    if (a === "open") { state.assistant.open = false; renderAssistant(); return openListing(t.dataset.id); }
    else if (a === "save") {
      if (!state.user) { toast("Sign in to save listings"); return go("account"); }
      const id = t.dataset.id, remove = state.saved.has(id);
      state.saved[remove ? "delete" : "add"](id); render();
      try { await api("/api/saved", { method: "POST", body: JSON.stringify({ listingId: id, remove }) }); }
      catch (err) { state.saved[remove ? "add" : "delete"](id); render(); toast("Could not update saved listing"); }
    }
    else if (a === "browse-type") { state.filters.type = t.dataset.type; state.filters.q = ""; return go("filters"); }
    else if (a === "chip") {
      if (t.dataset.value === "filters") return go("filters");
      const k = t.dataset.key;
      state.chips[k] === t.dataset.value ? delete state.chips[k] : state.chips[k] = t.dataset.value;
      if (k === "postCat") { state.postCategory = t.dataset.value; delete state.chips[k]; }
      if (k === "authMode") { state.authMode = t.dataset.value; delete state.chips[k]; }
      render();
    }
    else if (a === "inbox-tab") { state.chips.inboxTab = t.dataset.value; render(); }
    else if (a === "service-trade") {
      const tr = t.dataset.trade;
      state.chips.servicesTrade === tr ? delete state.chips.servicesTrade : state.chips.servicesTrade = tr;
      render();
    }
    else if (a === "clear-chips" || a === "clear-filters") {
      state.chips = {}; state.filters = { q: "", type: "", estate: "", maxPrice: "", maxDistance: "", category: "" };
      render(); if (state.page === "filters") loadListings();
    }
    else if (a === "retry") return loadListings();
    else if (a === "retry-building") { await loadBuilding(); return render(); }
    else if (a === "message") {
      if (!state.user) { toast("Sign in to message the poster"); return go("account"); }
      try {
        const d = await api("/api/conversations", { method: "POST", body: JSON.stringify({ listingId: t.dataset.id }) });
        return openThread(d.id);
      } catch (err) { toast(err.message); }
    }
    else if (a === "thread") return openThread(t.dataset.id);
    else if (a === "back") return goBack();
    else if (a === "logout") {
      await api("/api/auth/logout", { method: "POST" });
      state.user = null; state.saved = new Set(); state.conversations = []; state.building = null;
      toast("Signed out"); render();
    }
    else if (a === "join-building") {
      if (!state.user) return go("account");
      try { await api("/api/building/join-requests", { method: "POST", body: JSON.stringify({ buildingName: t.dataset.building || (state.buildings[0] && state.buildings[0].name) }) });
        toast("Join request submitted — pending approval"); await loadBuilding();
      } catch (err) { toast(err.message); }
    }
    else if (a === "share") {
      const it = state.items.find(x => x.id === t.dataset.id) || state.item;
      if (!it) return;
      const url = location.origin + "/?listing=" + it.id;
      document.getElementById("shareSheet").innerHTML = `<div class="share-preview">
          ${photo(it, "")}<div class="meta"><b>${esc(it.title)}</b><div class="price">${money(it.price)}</div><span>${esc(it.estate)}</span></div></div>
        <div class="share-title">Share this listing</div>
        <div class="quick-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
          <button type="button" class="quick-tile lime" data-action="share-channel" data-channel="Copy link"><span class="quick-circle link">${ICONS.copy}</span><b>Copy link</b></button>
          <button type="button" class="quick-tile" data-action="native-share"><span class="quick-circle more">${ICONS.share}</span><b>Share via device</b></button>
        </div>
        <div class="copy-row"><input type="text" readonly value="${esc(url)}" aria-label="Share link" /><button type="button" data-action="copy-link">Copy</button></div>
        <div class="verification-note" style="margin-top:10px;">Message the poster in BIZO Inbox — in-app messaging is the primary contact route.</div>`;
      state.sheetTrigger = document.activeElement;
      document.getElementById("sheetBackdrop").hidden = false;
      document.getElementById("shareSheet").querySelector("button")?.focus();
    }
    else if (a === "copy-link" || (a === "share-channel" && t.dataset.channel === "Copy link")) {
      const input = document.querySelector(".copy-row input"); if (!input) return;
      input.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(input.value); toast("Link copied"); }
        catch (err) { toast("Select and copy the link"); }
      } else toast("Select and copy the link");
    }
    else if (a === "native-share") {
      const url = document.querySelector(".copy-row input")?.value;
      if (navigator.share) navigator.share({ title: "BIZO listing", url }).catch(() => {});
      else toast("Use Copy link to share");
    }
    else if (a === "toast") toast(t.dataset.msg);
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      document.getElementById("sheetBackdrop").hidden = true;
      document.getElementById("estateMenu").hidden = true;
      if (state.assistant.open) { state.assistant.open = false; renderAssistant(); }
    }
    if (e.key === "Tab" && !document.getElementById("sheetBackdrop").hidden) {
      const items = Array.from(document.getElementById("shareSheet").querySelectorAll("button, input"));
      if (items.length) {
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0].focus(); }
      }
    }
  });
  document.getElementById("sheetBackdrop").addEventListener("click", e => {
    if (e.target.id === "sheetBackdrop") { e.currentTarget.hidden = true; state.sheetTrigger?.focus?.(); }
  });

  document.addEventListener("submit", async e => {
    if (e.target.matches(".search-pill")) {
      e.preventDefault(); state.filters.q = e.target.querySelector("input").value.trim(); go("filters");
    } else if (e.target.matches("#assistantForm")) {
      e.preventDefault(); const inp = e.target.querySelector("input"); askBizo(inp.value); inp.value = "";
    } else if (e.target.matches("#authForm")) {
      e.preventDefault(); state.error = "";
      const fd = new FormData(e.target);
      const mode = state.authMode;
      state.authPromise = (async () => {
        try {
          await api("/api/auth/" + (mode === "register" ? "register" : "login"), {
            method: "POST", body: JSON.stringify(Object.fromEntries(fd.entries()))
          });
          await refreshUser(); toast(mode === "register" ? "Account created" : "Signed in");
        } catch (err) { state.error = err.message; render(); }
        finally { state.authPromise = null; }
      })();
      await state.authPromise;
    } else if (e.target.matches("#postForm")) {
      e.preventDefault(); state.postError = "";
      try {
        const d = await api("/api/listings", { method: "POST", body: new FormData(e.target) });
        toast("Listing published"); await loadListings();
        state.item = d.item; state.comments = []; go("listing");
      } catch (err) { state.postError = err.message; render(); }
    } else if (e.target.matches("#commentForm")) {
      e.preventDefault();
      if (!state.user) { toast("Sign in to comment"); return go("account"); }
      const inp = e.target.querySelector("input"); const body = inp.value.trim(); if (!body) return;
      try {
        await api("/api/listings/" + state.item.id + "/comments", { method: "POST", body: JSON.stringify({ body }) });
        inp.value = ""; const d = await api("/api/listings/" + state.item.id);
        state.comments = d.comments || []; render(); toast("Comment added");
      } catch (err) { toast(err.message); }
    } else if (e.target.matches("#composerForm")) {
      e.preventDefault();
      const inp = e.target.querySelector("input"); const body = inp.value.trim(); if (!body) return;
      try {
        await api("/api/conversations/" + state.threadId + "/messages", { method: "POST", body: JSON.stringify({ body }) });
        inp.value = ""; const d = await api("/api/conversations/" + state.threadId + "/messages");
        state.messages = d.messages || []; await loadConversations(); render();
        const box = document.querySelector(".messages"); if (box) box.scrollTop = box.scrollHeight;
      } catch (err) { toast(err.message); }
    } else if (e.target.matches("#repairForm")) {
      e.preventDefault();
      try {
        await api("/api/building/repairs", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(e.target).entries())) });
        await loadBuilding(); toast("Repair request submitted");
      } catch (err) { toast(err.message); }
    }
  });

  document.addEventListener("change", async e => {
    if (e.target.id === "postPhoto" && e.target.files && e.target.files[0]) {
      document.getElementById("uploadLabel").textContent = e.target.files[0].name.slice(0, 16);
    }
    const f = e.target.dataset.filter;
    if (f) { state.filters[f] = e.target.value; await loadListings(); }
  });
  document.addEventListener("input", e => {
    if (e.target.dataset.filter === "q") {
      state.filters.q = e.target.value;
      const pos = e.target.selectionStart;
      api("/api/listings?" + new URLSearchParams(Object.entries(state.filters).filter(([, v]) => v)))
        .then(d => { state.items = d.items || []; state.counts = d.counts || state.counts; render();
          const again = document.querySelector('[data-filter="q"]'); if (again) { again.focus(); again.setSelectionRange(pos, pos); } })
        .catch(() => {});
    }
  });

  /* ---------------- Boot ---------------- */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  (async function boot() {
    const params = new URLSearchParams(location.search);
    await Promise.all([loadListings(), refreshUser(), api("/api/buildings").then(d => { state.buildings = d.items || []; }).catch(() => {})]);
    render();
    if (params.get("listing")) await openListing(params.get("listing"));
  })();
})();
