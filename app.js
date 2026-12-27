/* BIZO — Gate 2 Phase 1-2 prototype
   Static in-memory blueprint. No backend, no production data, no fabricated counts. */

(function () {
  "use strict";

  const ESTATES = ["Kilimani", "Kileleshwa", "Westlands", "South C", "Buruburu"];
  const A = "assets/";
  function asset(name) { return (window.BIZO_IMAGES && window.BIZO_IMAGES[name]) || A + name; }

  /* verificationState: "not stated" | "seller claim" | "bizo verification recorded"
     Only "bizo verification recorded" may display a verification badge, and only with
     method + timestamp + actor fields present. Demo records carry no recorded checks. */
  const LISTINGS = [
    { id: "m1", type: "mali", title: 'Samsung 55" Crystal UHD TV', price: 28500, priceLabel: "", estate: "Kilimani", distance: 0.45, condition: "Like new", seller: "Wanjiru M.", verificationState: "not stated", posted: "2 hours ago", img: asset("smart_tv.jpg"), details: "Full smart TV with remote and wall bracket. Bought 8 months ago, original box available. Selling because upgrading size.", availability: "Not stated", category: "Electronics", cat: "Electronics" },
    { id: "m2", type: "mali", title: "Oak 3-seater sofa, warm beige", price: 18000, priceLabel: "", estate: "Kilimani", distance: 0.6, condition: "Good", seller: "David K.", verificationState: "not stated", posted: "5 hours ago", img: asset("oak_sofa.jpg"), details: "Solid wood frame, clean fabric, no stains. Pickup in Kilimani; buyer arranges transport.", availability: "Not stated", category: "Furniture", cat: "Furniture" },
    { id: "m3", type: "mali", title: "Front-load washing machine 7kg", price: 22000, priceLabel: "", estate: "Kileleshwa", distance: 2.4, condition: "Good", seller: "Amina H.", verificationState: "seller claim", verificationClaim: "Seller says phone is verified", posted: "1 day ago", img: asset("washing_machine.jpg"), details: "Working well, serviced in October. Comes with water inlet hose.", availability: "Not stated", category: "Appliances", cat: "Appliances" },
    { id: "m4", type: "mali", title: "Bluetooth speaker + headphones", price: 9200, priceLabel: "", estate: "Kilimani", distance: 0.5, condition: "Like new", seller: "Kevin N.", verificationState: "not stated", posted: "6 hours ago", img: asset("audio_gear.jpg"), details: "Portable speaker with great battery life plus over-ear headphones, both in excellent condition.", availability: "Not stated", category: "Electronics", cat: "Electronics" },
    { id: "h1", type: "homes", title: "1-bedroom furnished apartment", price: 45000, priceLabel: "/month", estate: "Kilimani", distance: 0.9, condition: "Furnished", seller: "Kilimani Heights", verificationState: "not stated", posted: "Today", img: asset("kilimani_room.jpg"), details: "Bright 1-bedroom on the 3rd floor, water and garbage included. Secure building with caretaker.", availability: "Confirm availability", category: "Apartment", cat: "Apartments", specs: "1 bed · 1 bath · 58 sqm" },
    { id: "h2", type: "homes", title: "Master room with balcony", price: 22000, priceLabel: "/month", estate: "Kileleshwa", distance: 2.1, condition: "Room", seller: "Grace M.", verificationState: "not stated", posted: "1 day ago", img: asset("master_room.jpg"), details: "Spacious room in a 3-bedroom apartment, shared kitchen, own balcony. Quiet street.", availability: "Confirm availability", category: "Room", cat: "Rooms", specs: "1 room · shared bath · balcony" },
    { id: "h3", type: "homes", title: "Studio apartment near Yaya Centre", price: 32000, priceLabel: "/month", estate: "Kilimani", distance: 1.4, condition: "Studio", seller: "Samuel R.", verificationState: "not stated", posted: "2 days ago", img: asset("kilimani_room.jpg"), details: "Open-plan studio, tiled floor, ample storage. Walking distance to shops and matatu stage.", availability: "Confirm availability", category: "Studio", cat: "Studios", specs: "Studio · 1 bath · 40 sqm" },
    { id: "s1", type: "services", title: "Fundi — plumbing & leak repairs", price: 1500, priceLabel: "call-out", estate: "Kilimani", distance: 1.0, condition: "Quote on request", seller: "Joseph Mwangi", verificationState: "not stated", posted: "Active in this preview", img: asset("fundi_portrait.jpg"), details: "Pipe leaks, taps, toilets, water heaters and general plumbing for homes in Kilimani and Kileleshwa.", availability: "Confirm availability", category: "Plumbing", cat: "All" },
    { id: "s2", type: "services", title: "House cleaning & ironing", price: 1200, priceLabel: "/visit", estate: "Kilimani", distance: 0.6, condition: "Quote on request", seller: "Esther W.", verificationState: "not stated", posted: "Active in this preview", img: "", details: "Regular and one-off cleaning, laundry and ironing. Supplies provided on request.", availability: "Confirm availability", category: "Cleaning", cat: "All" }
  ];

  const state = {
    page: "discover",
    estate: "Kilimani",
    filters: { query: "", estate: "", distance: "", price: "", category: "" },
    chips: {},
    saved: new Set(),
    selectedId: "m1",
    postCategory: "mali",
    signedIn: false,
    userName: "",
    residentPreview: false,
    activeThread: "t1",
    history: [],
    sheetTrigger: null,
    activeMember: false,
    threads: [
      { id: "t1", listingId: "m1", seller: "Wanjiru M.", title: 'Samsung 55" Crystal UHD TV', unread: 0, msgs: [] },
      { id: "t2", listingId: "s1", seller: "Joseph Mwangi", title: "Fundi — plumbing & leak repairs", unread: 0, msgs: [] }
    ]
  };

  const ICONS = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" stroke-linejoin="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    chev: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="m4 12 16-8-5 16-3-6-8-2Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M18 6l-2 2M8 16l-2 2"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9H3z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.8-2.8 2.3-2.7Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 10-12h-7l0-8Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v12H9l-5 4V5Z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
  };

  const SERVICE_TILES = [
    ["Plumbing", ICONS.wrench], ["Cleaning", ICONS.spark], ["Electrical", ICONS.bolt],
    ["Appliance repair", ICONS.settings], ["Painting", ICONS.home], ["Other trades", ICONS.shield]
  ];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function money(n) { return "KES " + Number(n).toLocaleString("en-KE"); }
  function dist(km) { return km == null ? "Distance not stated" : (km < 1 ? Math.round(km * 1000) + "m" : km.toFixed(1) + " km"); }
  function getListing(id) {
    const found = LISTINGS.find(l => l.id === id);
    if (!found) console.warn("BIZO: listing not found", id);
    return found || LISTINGS[0];
  }
  function scopedListings() { return LISTINGS.filter(l => l.estate === state.estate); }
  function avatar(item) {
    return item.img ? `<img class="avatar" src="${item.img}" alt="" loading="lazy" />`
      : `<span class="avatar-initial">${esc(item.seller.charAt(0))}</span>`;
  }
  function verificationNote(item) {
    if (item.verificationState === "bizo verification recorded" && item.verificationMethod && item.verificationTime && item.verificationActor) {
      return `<div class="verification-note recorded">BIZO verified ${esc(item.verificationMethod)} on ${esc(item.verificationTime)} by ${esc(item.verificationActor)}</div>`;
    }
    if (item.verificationState === "seller claim") {
      return `<div class="verification-note">${esc(item.verificationClaim || "Seller claim, not verified by BIZO")}</div>`;
    }
    return `<div class="verification-note">Not stated</div>`;
  }
  function previewLabel(n) {
    return `<p class="preview-label">Illustrative preview · ${n} demo record${n === 1 ? "" : "s"} · generated photography for review only</p>`;
  }

  function searchPill(placeholder, filterPage) {
    return `<form class="search-pill" data-action="search-form">
      ${ICONS.search}
      <input type="search" name="q" value="${esc(state.filters.query)}" placeholder="${esc(placeholder)}" aria-label="Search" />
      <button type="submit" class="filter-btn" data-goto="${filterPage || "filters"}" aria-label="Filters">${ICONS.sliders}</button>
    </form>`;
  }
  function pills(items, key) {
    return `<div class="pills">${items.map(([label, val]) =>
      `<button type="button" class="pill ${state.chips[key] === val ? "is-active" : ""}" data-action="chip" data-key="${key}" data-value="${esc(val)}">${esc(label)}</button>`
    ).join("")}</div>`;
  }
  function heartBtn(item, inMedia) {
    const s = state.saved.has(item.id);
    return `<button type="button" class="${inMedia ? "heart" : "icon-btn"} ${s ? "is-saved" : ""}" data-action="save" data-id="${item.id}" aria-label="${s ? "Remove from saved" : "Save listing"}" aria-pressed="${s}">${ICONS.heart}</button>`;
  }
  function shareBtn(item, compact) {
    return `<button type="button" class="share-btn ${compact ? "icon-only" : ""}" data-action="share" data-id="${item.id}" aria-label="Share ${esc(item.title)}">${ICONS.share}${compact ? "" : "<span>Share</span>"}</button>`;
  }
  function photoCard(item) {
    return `<article class="photo-card">
      <div class="media">
        <img src="${item.img}" alt="${esc(item.title)}" loading="lazy" />
        ${heartBtn(item, true)}
        <span class="badge-cond">${esc(item.condition)}</span>
      </div>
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
    return `<div class="list-row">
      <img class="thumb" src="${item.img}" alt="${esc(item.title)}" loading="lazy" />
      <div class="info">
        <button type="button" class="pcard-title" data-action="open" data-id="${item.id}">${esc(item.title)}</button>
        <div class="price">${money(item.price)} <small style="font-size:11px;color:var(--muted);">${esc(item.priceLabel)}</small></div>
        <div class="meta">${esc(item.specs || item.condition)} · ${dist(item.distance)} away</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        ${shareBtn(item, true)}
        <button type="button" class="icon-btn" data-action="open" data-id="${item.id}" aria-label="View ${esc(item.title)}">${ICONS.chev}</button>
      </div>
    </div>`;
  }

  function catCountGrid(items) {
    const src = items || scopedListings();
    const cats = [
      ["Mali", "Items for sale", "mali", "mali"],
      ["Homes", "Rooms & rentals", "homes", "homes"],
      ["Services", "Local providers", "services", "services"]
    ];
    return `<div class="cat-count-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">${cats.map(([name, sub, page, type]) => {
      const n = src.filter(l => l.type === type).length;
      return `<button type="button" class="cat-count-tile" data-page="${page}"><b>${name}</b><span>${sub} · ${n} in this preview</span></button>`;
    }).join("")}</div>`;
  }
  function trustStrip() {
    return `<div class="trust-strip">
      <div class="t-item">${ICONS.check}<b>Free to list</b><p>Create a listing from one Post button.</p></div>
      <div class="t-item">${ICONS.chat}<b>Message in BIZO Inbox</b><p>Keep enquiries and listing context together.</p></div>
      <div class="t-item">${ICONS.shield}<b>Meet safely</b><p>Agree in Inbox, meet in public and inspect before paying.</p></div>
    </div>`;
  }

  function renderDiscover() {
    const inEstate = scopedListings();
    const chip = state.chips.discoverChip || "";
    const activeSet = inEstate.filter(l => (chip !== "near" || l.distance <= 2.5) && (chip !== "20k" || l.price <= 20000));
    const nearby = activeSet.filter(l => l.distance <= 2.5).slice(0, 5);
    const shopItems = activeSet.filter(l => l.type === "mali");
    const cat = state.chips.discoverCat || "All";
    const grid = cat === "All" ? shopItems : shopItems.filter(l => l.cat === cat);
    return `
      <div class="greeting">
        <div><h1>${state.signedIn ? "Karibu" : "Karibu, Nairobi"}</h1><div class="sub">${ICONS.pin} ${esc(state.estate)} · ${activeSet.length} listings in this preview</div></div>
      </div>
      ${searchPill("Search rooms, items, fundis...", "filters")}
      ${pills([["Nearby now", "near"], ["Under KES 20k", "20k"], ["All filters", "filters"]], "discoverChip")}
      ${catCountGrid(activeSet)}

      <div class="section-head"><h2>Items you'll love</h2><button type="button" class="text-link" data-page="mali">See all</button></div>
      ${previewLabel(nearby.length)}
      <div class="nearby-row">${nearby.map(i => `<article class="nearby-card">
        <button type="button" style="display:block;width:100%;text-align:left;" data-action="open" data-id="${i.id}">
          <img class="img" src="${i.img}" alt="${esc(i.title)}" loading="lazy" />
          <div class="body"><div class="title">${esc(i.title)}</div><div class="price">${money(i.price)}</div><div class="dist">${dist(i.distance)} · ${esc(i.estate)}</div></div>
        </button>
        ${shareBtn(i, true)}
      </article>`).join("")}</div>

      <div class="section-head"><h2>Shop Mali</h2><button type="button" class="text-link" data-page="mali">Open Mali</button></div>
      ${pills([["All", "All"], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], "discoverCat")}
      ${previewLabel(grid.length)}
      <div class="photo-grid">${grid.map(photoCard).join("")}</div>

      <div class="section-head"><h2>Homes & services near you</h2><button type="button" class="text-link" data-page="homes">Explore</button></div>
      ${[activeSet.find(l => l.type === "homes"), activeSet.find(l => l.type === "services")].filter(Boolean).map(listRow).join("")}
      ${trustStrip()}

      <div class="discover-tail">
        <div class="promo-market">
          <div class="promo-copy">
            <h2>Your neighbourhood, all in one place.</h2>
            <p>Find rooms, items and local services around your estate.</p>
            <button type="button" class="pill-cta" data-page="post">Post something ${ICONS.arrow}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderMali() {
    const cat = state.chips.maliCat || "All";
    const base = scopedListings().filter(l => l.type === "mali");
    let items = base;
    if (cat !== "All") items = items.filter(l => l.cat === cat);
    for (const [k, v] of Object.entries(state.chips)) {
      if (k === "maliPrice" && v) items = items.filter(l => l.price <= Number(v));
      if (k === "maliNear" && v) items = items.filter(l => l.distance <= Number(v));
    }
    return `
      <div class="greeting"><div><h1>Mali</h1><div class="sub">${ICONS.pin} ${esc(state.estate)}, Nairobi · neighbour-to-neighbour</div></div></div>
      ${searchPill("Search items for sale...", "filters")}
      ${pills([["All", "All"], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], "maliCat")}
      <div class="pills">
        <button type="button" class="pill ${state.chips.maliNear === "1" ? "is-active" : ""}" data-action="chip" data-key="maliNear" data-value="1">Nearby ≤1 km</button>
        <button type="button" class="pill ${state.chips.maliPrice === "20000" ? "is-active" : ""}" data-action="chip" data-key="maliPrice" data-value="20000">Under KES 20k</button>
        ${state.chips.maliNear || state.chips.maliPrice ? `<button type="button" class="pill" data-action="clear-chips">Clear filters</button>` : ""}
      </div>
      ${catCountGrid(scopedListings())}
      <div class="section-head"><h2>New around ${esc(state.estate)}</h2><button type="button" class="text-link" data-page="post">Post an item</button></div>
      ${previewLabel(items.length)}
      ${items.length ? `<div class="photo-grid">${items.map(photoCard).join("")}</div>`
        : `<div class="empty"><h3>No items match</h3><p>Try clearing a filter.</p><button type="button" class="pill is-active" data-action="clear-chips">Clear filters</button></div>`}
      ${trustStrip()}
    `;
  }

  function renderHomes() {
    const cat = state.chips.homesCat || "All";
    let items = scopedListings().filter(l => l.type === "homes");
    if (cat !== "All") items = items.filter(l => l.cat === cat);
    const hero = items[0];
    return `
      <div class="greeting"><div><h1>Homes</h1><div class="sub">${ICONS.pin} Rooms, studios & apartments around ${esc(state.estate)}</div></div></div>
      ${searchPill("Search by estate, rent or room type...", "filters")}
      ${pills([["All", "All"], ["Rooms", "Rooms"], ["Studios", "Studios"], ["Apartments", "Apartments"], ["Filters", "filters"]], "homesCat")}
      ${hero ? `<article class="hero-property">
        <div class="hero-img"><img src="${hero.img}" alt="${esc(hero.title)}" /><span class="hero-overlay-price">${money(hero.price)} /mo</span></div>
        <div class="hero-body">
          <div class="section-sub" style="margin:0 0 6px;">${esc(hero.availability)}</div>
          <button type="button" class="pcard-title" style="font-size:19px;" data-action="open" data-id="${hero.id}">${esc(hero.title)}</button>
          <div class="specs"><span>${ICONS.home} ${esc(hero.specs)}</span><span>${ICONS.pin} ${esc(hero.estate)} · ${dist(hero.distance)}</span></div>
          <div style="display:flex;gap:8px;margin-top:14px;align-items:center;"><button type="button" class="cta-main" style="padding:11px;" data-action="open" data-id="${hero.id}">View details</button>${heartBtn(hero, false)}${shareBtn(hero)}</div>
        </div>
      </article>` : ""}
      <div class="section-head"><h2>More places nearby</h2><button type="button" class="text-link" data-page="filters">Filter</button></div>
      ${previewLabel(Math.max(0, items.length - 1))}
      ${items.slice(1).map(listRow).join("") || '<div class="empty"><p>No places match this category.</p></div>'}
    `;
  }

  function renderServices() {
    const base = scopedListings().filter(l => l.type === "services");
    const trade = state.chips.servicesTrade || "";
    const providers = trade ? base.filter(l => l.category === trade || l.title.toLowerCase().includes(trade.toLowerCase())) : base;
    return `
      <div class="greeting"><div><h1>Services</h1><div class="sub">${ICONS.pin} Local trades around ${esc(state.estate)}</div></div></div>
      ${searchPill("Search for a service...", "filters")}
      <div class="tile-grid">${SERVICE_TILES.map(([name, icon]) =>
        `<button type="button" class="tile ${trade === name ? "is-active" : ""}" data-action="service-trade" data-trade="${esc(name)}"><span class="tile-icon">${icon}</span><b>${esc(name)}</b></button>`
      ).join("")}</div>
      <div class="section-head"><h2>Providers near you</h2>${trade ? `<button type="button" class="text-link" data-action="clear-chips">Clear trade</button>` : ""}</div>
      ${previewLabel(providers.length)}
      ${providers.length ? providers.map(listRow).join("")
        : `<div class="empty"><h3>No providers listed for ${esc(trade)} yet</h3><p>Try another trade or clear the filter.</p><button type="button" class="pill" data-action="clear-chips">Show all providers</button></div>`}
    `;
  }

  function renderInbox() {
    const unread = state.threads.reduce((n, t) => n + (t.unread || 0), 0);
    return `
      <div class="greeting"><div><h1>Inbox</h1><div class="sub">${state.threads.length} conversations in this preview · ${unread} unread</div></div></div>
      <div class="tab-counts">
        <button type="button" class="tab-count ${state.chips.inboxTab !== "unread" ? "is-active" : ""}" data-action="inbox-tab" data-value="all">All <em>${state.threads.length}</em></button>
        <button type="button" class="tab-count ${state.chips.inboxTab === "unread" ? "is-active" : ""}" data-action="inbox-tab" data-value="unread">Unread <em>${unread}</em></button>
      </div>
      ${searchPill("Search by person or listing...", "inbox")}
      <div class="chat-list">${state.threads.filter(t => state.chips.inboxTab !== "unread" || t.unread > 0).map(t => {
        const last = t.msgs[t.msgs.length - 1];
        const previewText = last ? last.text : "Start the conversation";
        return `<button type="button" class="chat-item ${state.activeThread === t.id && state.page === "thread" ? "is-active" : ""}" data-action="thread" data-id="${t.id}">
          <span class="avatar-initial">${esc(t.seller.charAt(0))}</span>
          <div class="body"><div class="top"><b>${esc(t.seller)}</b><small>${esc(last ? last.time : "No messages")}</small></div>
          <div class="sub">${esc(t.title)}</div><div class="msg">${esc(previewText)}</div></div>
          ${t.unread ? `<span class="unread">${t.unread}</span>` : ""}
        </button>`;
      }).join("") || '<div class="empty"><p>No unread conversations.</p></div>'}</div>
    `;
  }

  function renderThread() {
    const t = state.threads.find(x => x.id === state.activeThread) || state.threads[0];
    const item = getListing(t.listingId);
    return `
      <div style="display:flex;align-items:center;gap:10px;margin:8px 0 12px;">
        <button type="button" class="round-action" data-action="back" aria-label="Back">${ICONS.back}</button>
        <div style="flex:1;"><div style="font-size:15px;font-weight:800;">${esc(t.seller)}</div><div style="font-size:11px;color:var(--muted);">${esc(t.title)}</div></div>
        <button type="button" class="round-action" data-action="open" data-id="${item.id}" aria-label="View listing">${ICONS.home}</button>
      </div>
      <div class="messages">${t.msgs.length ? t.msgs.map(m => `<div class="bubble ${m.from}">${esc(m.text)}<time>${esc(m.time)}</time></div>`).join("")
        : `<div class="empty"><h3>No messages yet</h3><p>Say hello to ${esc(t.seller)} about ${esc(t.title)}.</p></div>`}</div>
      <form class="composer" id="composerForm"><input type="text" name="message" placeholder="Message ${esc(t.seller.split(" ")[0])}..." autocomplete="off" required /><button type="submit" aria-label="Send">${ICONS.send}</button></form>
      <div class="safety">Keep conversations in BIZO Inbox. Meet around the estate in a public place and inspect the item before paying.</div>
    `;
  }

  function renderListing() {
    const item = getListing(state.selectedId);
    return `
      <div class="detail-hero">
        <img src="${item.img}" alt="${esc(item.title)}" />
        <button type="button" class="detail-back" data-action="back" aria-label="Back">${ICONS.back}</button>
        <span class="detail-heart">${heartBtn(item, true)}</span>
      </div>
      <div class="detail-title-row"><h1>${esc(item.title)}</h1><div class="detail-price">${money(item.price)} <small>${esc(item.priceLabel)}</small></div></div>
      <div class="chip-row"><span class="mini-chip">${esc(item.category)}</span><span class="mini-chip">${esc(item.condition)}</span><span class="mini-chip">${esc(item.availability)}</span></div>
      <div class="section-sub">${esc(item.estate)} · ${dist(item.distance)} away · ${esc(item.posted)}</div>
      <div class="card-surface"><h3>Details</h3><p>${esc(item.details)}</p></div>
      <div class="card-surface seller-row">${avatar(item)}<div><h3 style="margin:0;">${esc(item.seller)}</h3>${verificationNote(item)}</div></div>
      <div class="sticky-cta"><button type="button" class="cta-main" data-action="message" data-id="${item.id}">Message poster</button>${heartBtn(item, false)}${shareBtn(item, true)}</div>
      <div class="safety">Safety: keep chat in BIZO Inbox, meet in a public place and check the item or room before paying. Verification above shows only what is recorded in this preview.</div>
    `;
  }

  function renderPost() {
    if (!state.signedIn) {
      return `<div class="greeting"><div><h1>Post on BIZO</h1><div class="sub">Sign in first to publish a listing</div></div></div>
        <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div><h2>Sign in to post</h2>
          <p>BIZO requires sign-in before publishing so neighbours know who listed an item. Creating an account also lets you manage your listings and conversations.</p>
          <button type="button" class="cta-main" style="display:block;" data-page="account">Sign in or create account</button></div>`;
    }
    const dynamic = state.postCategory === "mali"
      ? `<div class="form-row"><div class="field"><label>Price (KES)</label><input type="number" name="price" min="1" required placeholder="Enter a price" /></div><div class="field"><label>Condition</label><select name="condition"><option>Like new</option><option>Good</option><option>Fair</option></select></div></div>`
      : state.postCategory === "homes"
      ? `<div class="form-row"><div class="field"><label>Monthly rent (KES)</label><input type="number" name="price" min="1" required placeholder="Enter monthly rent" /></div><div class="field"><label>Type</label><select name="condition"><option>Room</option><option>Studio</option><option>1-bedroom</option></select></div></div>`
      : `<div class="form-row"><div class="field"><label>Trade</label><select name="condition"><option>Plumbing</option><option>Electrical</option><option>Cleaning</option><option>Appliance repair</option></select></div><div class="field"><label>Typical charge (KES)</label><input type="number" name="price" min="1" required placeholder="Enter a charge" /></div></div>`;
    return `
      <div class="greeting"><div><h1>Post on BIZO</h1><div class="sub">One entry point · a form that fits your category</div></div></div>
      ${pills([["Item for sale", "mali"], ["Room or rental", "homes"], ["Service", "services"]], "postCat")}
      <form class="form-card" id="postForm">
        <div class="field"><label>Photos (required)</label><div class="upload-row">
          <label class="upload-box" id="uploadBox">${ICONS.plus}<span id="uploadLabel">Add photo</span><input type="file" id="postPhoto" accept="image/*" required /></label>
          <div class="upload-box" style="opacity:.5">No substitution</div><div class="upload-box" style="opacity:.35">Real photos only</div>
        </div><small>Select your own photograph. This preview shows a local selection only; no upload happens until a backend is connected.</small></div>
        <div class="field"><label>Title</label><input type="text" name="title" required placeholder="What are you posting?" /></div>
        ${dynamic}
        <div class="field"><label>Estate</label><select name="estate">${ESTATES.map(e => `<option ${e === state.estate ? "selected" : ""}>${e}</option>`).join("")}</select></div>
        <div class="field"><label>Description</label><textarea name="details" rows="3" placeholder="Give neighbours the details they need."></textarea></div>
        <button type="submit" class="cta-main btn-block">Publish listing</button>
      </form>
      <div class="card-surface"><h3>Publishing rules</h3><p>Sign-in and your own photographs are required. Verification badges show only checks BIZO has actually recorded. Success appears only after server confirmation in the live product.</p></div>
    `;
  }

  function applyFilters(items, f) {
    return items.filter(l => {
      if (f.query && !(l.title + " " + l.category + " " + l.estate + " " + l.seller).toLowerCase().includes(f.query.toLowerCase())) return false;
      if (f.estate && l.estate !== f.estate) return false;
      if (f.price && l.price > Number(f.price)) return false;
      if (f.distance && l.distance > Number(f.distance)) return false;
      if (f.category && l.type !== f.category) return false;
      return true;
    });
  }
  function renderFilters() {
    const f = state.filters;
    const items = applyFilters(LISTINGS, f);
    return `
      <div style="display:flex;align-items:center;gap:10px;margin:8px 0 14px;"><button type="button" class="round-action" data-action="back" aria-label="Back">${ICONS.back}</button><h1 style="font-size:21px;font-weight:800;margin:0;">Filters</h1></div>
      <div class="form-card">
        <div class="field"><label>Keyword</label><input type="search" data-filter="query" value="${esc(f.query)}" placeholder="Sofa, 1-bedroom, plumber..." /></div>
        <div class="form-row">
          <div class="field"><label>Estate</label><select data-filter="estate"><option value="">All estates</option>${ESTATES.map(e => `<option value="${e}" ${f.estate === e ? "selected" : ""}>${e}</option>`).join("")}</select></div>
          <div class="field"><label>Max price (KES)</label><select data-filter="price"><option value="">Any price</option>${[10000,20000,35000,50000].map(v => `<option value="${v}" ${f.price === String(v) ? "selected" : ""}>${money(v)}</option>`).join("")}</select></div>
          <div class="field"><label>Max distance</label><select data-filter="distance"><option value="">Any distance</option><option value="1" ${f.distance === "1" ? "selected" : ""}>Within 1 km</option><option value="3" ${f.distance === "3" ? "selected" : ""}>Within 3 km</option><option value="5" ${f.distance === "5" ? "selected" : ""}>Within 5 km</option></select></div>
          <div class="field"><label>Category</label><select data-filter="category"><option value="">All categories</option><option value="mali" ${f.category === "mali" ? "selected" : ""}>Mali</option><option value="homes" ${f.category === "homes" ? "selected" : ""}>Homes</option><option value="services" ${f.category === "services" ? "selected" : ""}>Services</option></select></div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" data-action="clear-filters">Clear all</button>
          <span class="section-sub" style="margin:0;">${items.length} matching records in this preview</span>
        </div>
      </div>
      ${previewLabel(items.length)}
      ${items.length ? `<div class="photo-grid">${items.map(photoCard).join("")}</div>`
        : `<div class="empty"><h3>No matching records</h3><p>Try widening the price or distance.</p></div>`}
    `;
  }

  function renderMyBuilding() {
    if (!state.residentPreview) {
      return `
        <div class="greeting"><div><h1>My Building</h1><div class="sub">Private resident community</div></div></div>
        <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div>
          <h2>Sign in to continue</h2>
          <p>My Building is for active authorised building members. Guests, non-residents, and pending or declined applicants see only this gate or their own request status. Private content is not previewed here.</p>
          <button type="button" class="cta-main" style="display:block;" data-page="account">Sign in</button>
        </div>`;
    }
    return `
      <div class="blueprint-note">Blueprint resident preview only · Active authorised members see a separate private shell. No rent ledger, balances or payments.</div>
      <div class="greeting"><div><h1>Building community</h1><div class="sub">Authorised member view · example content</div></div></div>
      <div class="notice-card"><div class="notice-top"><b>Example notice</b><span class="tag-red">Important</span></div><p>Blueprint placeholder for a building notice. Real content comes only from an authorised building record.</p></div>
      <div class="notice-card"><div class="notice-top"><b>Example repair request</b><span class="tag-green">In progress</span></div><p>Blueprint placeholder for a resident repair update.</p></div>
      <div class="section-head"><h2>Services</h2></div>
      <div class="tile-grid">${[["Notices", ICONS.bell], ["Repairs", ICONS.wrench], ["Events", ICONS.calendar], ["Caretaker", ICONS.user], ["Discussions", ICONS.chat], ["Rules & docs", ICONS.doc]].map(([n, ic]) =>
        `<button type="button" class="tile" data-action="toast" data-msg="${n} section opens here for authorised residents."><span class="tile-icon">${ic}</span><b>${n}</b></button>`).join("")}</div>
    `;
  }

  function renderAccount() {
    if (!state.signedIn) {
      return `
        <div class="greeting"><div><h1>Sign in to BIZO</h1><div class="sub">Browse freely · sign in to post, message and join your building</div></div></div>
        <form class="form-card" id="authForm">
          <div class="field"><label>Phone number</label><input type="tel" placeholder="+254 7XX XXX XXX" required /><small>Phone verification is BIZO's first trust priority. Badges show only checks BIZO has actually recorded.</small></div>
          <div class="field"><label>Password</label><input type="password" placeholder="Enter password" required /></div>
          <button type="submit" class="cta-main btn-block">Sign in</button>
        </form>`;
    }
    return `
      <div class="profile-head"><span class="avatar-initial">${esc(state.userName || "You")}</span><div><h1>${esc(state.userName || "Your profile")}</h1><div class="verification-note">Phone verification: not recorded in this preview</div></div></div>
      <div class="rows">
        <button type="button" class="row" data-action="toast" data-msg="Account settings live under the profile."><span class="ic">${ICONS.user}</span>Account <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="You have ${state.saved.size} saved listings in this preview."><span class="ic">${ICONS.heart}</span>Saved listings <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="Saved searches sit near Discover and search."><span class="ic">${ICONS.search}</span>Saved searches <span class="chev">${ICONS.chev}</span></button>
        ${state.activeMember ? `<button type="button" class="row" data-page="mybuilding"><span class="ic">${ICONS.home}</span>My Building <span class="chev">${ICONS.chev}</span></button>` : ""}
        <button type="button" class="row" data-action="toast" data-msg="Notifications settings."><span class="ic">${ICONS.bell}</span>Notifications <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row danger" data-action="signout">Log out</button>
      </div>
    `;
  }

  function footerHtml() {
    return `<footer class="bizo-footer">
      <div class="f-intro"><h3>Find what you need around your estate in Nairobi.</h3>
        <p>BIZO connects neighbours to buy and sell items, find rooms, book local services and message posters directly. Free to list.</p></div>
      <div class="f-cols">
        <div class="f-col"><b>Discover</b><button type="button" data-page="discover">Browse listings</button><button type="button" data-page="mali">Mali</button><button type="button" data-page="homes">Homes</button></div>
        <div class="f-col"><b>Buy &amp; sell</b><button type="button" data-page="post">Post an item</button><button type="button" data-page="services">Local services</button><button type="button" data-page="inbox">Inbox</button></div>
        <div class="f-col"><b>Safety</b><button type="button" data-action="toast" data-msg="Meet in a public place, inspect before paying and keep chat in BIZO Inbox.">Safety tips</button><button type="button" data-action="toast" data-msg="Verification badges appear only where BIZO has recorded a check.">Verification policy</button><button type="button" data-page="account">Your account</button></div>
      </div>
      <div class="f-bottom"><span>© 2026 BIZO · Bingwa Zone · Nairobi</span><span>About us · Terms · Privacy · Marketplace policies</span></div>
    </footer>`;
  }

  function shareUrl(item) {
    const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "listing";
    return "https://bizo-web.pages.dev/l/" + slug + "-" + item.id;
  }
  function openShare(id) {
    const item = getListing(id);
    document.getElementById("shareSheet").innerHTML = `
      <div class="share-preview">
        <img src="${item.img}" alt="" />
        <div class="meta"><b>${esc(item.title)}</b><div class="price">${money(item.price)}</div><span>${esc(item.estate)}</span></div>
      </div>
      <div class="share-title">Share this listing</div>
      <div class="quick-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));">
        <button type="button" class="quick-tile lime" data-action="share-channel" data-channel="Copy link"><span class="quick-circle link">${ICONS.copy}</span><b>Copy link</b></button>
        <button type="button" class="quick-tile" data-action="native-share"><span class="quick-circle more">${ICONS.share}</span><b>Share via device</b></button>
      </div>
      <div class="copy-row"><input type="text" readonly value="${esc(shareUrl(item))}" aria-label="Blueprint share link" /><button type="button" data-action="copy-link">Copy</button></div>
      <div class="verification-note" style="margin-top:10px;">Blueprint link only — this route is not live. In-app messaging stays the primary way to contact the poster.</div>
    `;
    state.sheetTrigger = document.activeElement;
    document.getElementById("sheetBackdrop").hidden = false;
    const first = document.getElementById("shareSheet").querySelector("button");
    if (first) first.focus();
  }
  function closeShare() {
    document.getElementById("sheetBackdrop").hidden = true;
    if (state.sheetTrigger && state.sheetTrigger.focus) state.sheetTrigger.focus({ preventScroll: true });
    state.sheetTrigger = null;
  }
  function copyShareLink() {
    const input = document.querySelector(".copy-row input");
    if (!input) return;
    input.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(input.value)
        .then(() => toast("Blueprint link copied — not a live route"))
        .catch(() => toast("Select and copy the blueprint link"));
    } else {
      toast("Select and copy the blueprint link");
    }
  }

  function render() {
    const pages = {
      discover: renderDiscover, mali: renderMali, homes: renderHomes, services: renderServices,
      inbox: renderInbox, thread: renderThread, listing: renderListing, post: renderPost,
      filters: renderFilters, mybuilding: renderMyBuilding, account: renderAccount
    };
    const mainEl = document.getElementById("main");
    const active = document.activeElement;
    const sig = active && active.dataset ? [active.dataset.action, active.dataset.id, active.dataset.key, active.dataset.value, active.dataset.page].join("|") : "";
    mainEl.classList.toggle("page-discover", state.page === "discover");
    mainEl.innerHTML = (pages[state.page] || renderDiscover)() + footerHtml();
    if (sig && sig !== "||||") {
      const match = Array.from(mainEl.querySelectorAll("[data-action]")).find(el =>
        [el.dataset.action, el.dataset.id, el.dataset.key, el.dataset.value, el.dataset.page].join("|") === sig);
      if (match) match.focus({ preventScroll: true });
    }
    document.getElementById("estateLabel").textContent = state.estate;
    document.querySelectorAll("[data-page]").forEach(el => el.classList.toggle("is-active", el.dataset.page === state.page));
    const unread = state.threads.reduce((n, t) => n + (t.unread || 0), 0);
    for (const id of ["dnavBadge", "bnavBadge"]) {
      const el = document.getElementById(id);
      el.textContent = unread ? String(unread) : "";
      el.hidden = !unread;
    }
    const btn = document.getElementById("residentPreviewToggle");
    btn.setAttribute("aria-pressed", String(state.residentPreview));
    btn.textContent = "Resident view: " + (state.residentPreview ? "ON" : "OFF");
    document.getElementById("estateBtn").setAttribute("aria-expanded", String(!document.getElementById("estateMenu").hidden));
  }
  function toast(msg) {
    document.querySelectorAll(".toast").forEach(t => t.remove());
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3000);
  }
  function go(page, replace) {
    if (!replace && page !== state.page) { state.history.push(state.page); if (state.history.length > 20) state.history.shift(); }
    state.page = page; state.chips = {}; render();
    const main = document.getElementById("main"); if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function goBack() {
    const prev = state.history.pop() || "discover";
    state.page = prev; state.chips = {}; render();
    const main = document.getElementById("main"); if (main) main.scrollTop = 0;
  }
  function openThread(id) {
    const th = state.threads.find(x => x.id === id);
    if (th) th.unread = 0;
    state.activeThread = id;
    go("thread");
  }

  document.addEventListener("click", e => {
    if (e.target.id === "sheetBackdrop") { closeShare(); return; }
    const t = e.target.closest("[data-page], [data-action], .seg-btn, #estateBtn, #residentPreviewToggle, .estate-menu button, .text-link");
    if (!t) { if (!e.target.closest("#estateMenu")) { document.getElementById("estateMenu").hidden = true; document.getElementById("estateBtn").setAttribute("aria-expanded", "false"); } return; }
    if (t.classList.contains("seg-btn")) {
      if (t.dataset.viewport) {
        document.querySelectorAll("[data-viewport].seg-btn").forEach(b => b.classList.remove("is-active"));
        t.classList.add("is-active");
        document.getElementById("stage").dataset.viewport = t.dataset.viewport;
      }
      if (t.dataset.theme) {
        document.querySelectorAll("[data-theme].seg-btn").forEach(b => b.classList.remove("is-active"));
        t.classList.add("is-active");
        document.getElementById("stage").dataset.theme = t.dataset.theme;
      }
      return;
    }
    if (t.id === "estateBtn") {
      const m = document.getElementById("estateMenu");
      const open = !m.hidden;
      m.hidden = open;
      document.getElementById("estateBtn").setAttribute("aria-expanded", String(!open));
      if (!open) m.innerHTML = ESTATES.map(x => `<button type="button" class="${x === state.estate ? "is-active" : ""}" data-estate="${x}">${x}<small>${x === state.estate ? "Selected" : "Nairobi"}</small></button>`).join("");
      return;
    }
    if (t.dataset.estate) {
      state.estate = t.dataset.estate;
      document.getElementById("estateMenu").hidden = true;
      document.getElementById("estateBtn").setAttribute("aria-expanded", "false");
      render(); toast("Estate: " + state.estate); return;
    }
    if (t.id === "residentPreviewToggle") {
      state.residentPreview = !state.residentPreview;
      if (state.residentPreview) state.page = "mybuilding";
      render(); return;
    }
    if (t.dataset.page) { go(t.dataset.page); return; }

    const a = t.dataset.action;
    if (a === "open") { state.selectedId = t.dataset.id; go("listing"); }
    else if (a === "save") { const id = t.dataset.id; state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id); render(); }
    else if (a === "service-trade") {
      const tr = t.dataset.trade;
      state.chips.servicesTrade === tr ? delete state.chips.servicesTrade : state.chips.servicesTrade = tr;
      render();
    }
    else if (a === "chip") {
      if (t.dataset.value === "filters") { go("filters"); return; }
      const k = t.dataset.key;
      state.chips[k] === t.dataset.value ? delete state.chips[k] : state.chips[k] = t.dataset.value;
      if (k === "postCat") { state.postCategory = t.dataset.value; delete state.chips[k]; }
      render();
    }
    else if (a === "inbox-tab") { state.chips.inboxTab = t.dataset.value; render(); }
    else if (a === "clear-chips" || a === "clear-filters") { state.chips = {}; state.filters = { query: "", estate: "", distance: "", price: "", category: "" }; render(); }
    else if (a === "message") {
      if (!state.signedIn) { toast("Sign in to message the poster"); go("account"); return; }
      const item = getListing(t.dataset.id);
      let th = state.threads.find(x => x.listingId === item.id);
      if (!th) { th = { id: "t" + Date.now(), listingId: item.id, seller: item.seller, title: item.title, unread: 0, msgs: [] }; state.threads.unshift(th); }
      openThread(th.id);
    }
    else if (a === "thread") { openThread(t.dataset.id); }
    else if (a === "back") { goBack(); }
    else if (a === "signout") { state.signedIn = false; state.userName = ""; render(); toast("Signed out"); }
    else if (a === "share") { openShare(t.dataset.id); }
    else if (a === "share-channel" && t.dataset.channel === "Copy link") { copyShareLink(); }
    else if (a === "share-channel" || a === "native-share") {
      const input = document.querySelector(".copy-row input");
      if (navigator.share && a === "native-share") { navigator.share({ title: "BIZO listing", url: input ? input.value : "" }).catch(() => {}); }
      else toast("Blueprint share only — link is not live");
    }
    else if (a === "copy-link") { copyShareLink(); }
    else if (a === "toast") { toast(t.dataset.msg); }
  });

  document.addEventListener("keydown", e => {
    const backdrop = document.getElementById("sheetBackdrop");
    if (!backdrop.hidden && e.key === "Tab") {
      const items = Array.from(document.getElementById("shareSheet").querySelectorAll("button, input"));
      if (items.length) {
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    if (e.key === "Escape") {
      closeShare();
      document.getElementById("estateMenu").hidden = true;
      document.getElementById("estateBtn").setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("submit", e => {
    if (e.target.matches(".search-pill")) {
      e.preventDefault();
      if (e.submitter && e.submitter.dataset.goto) { go(e.submitter.dataset.goto); return; }
      state.filters.query = e.target.querySelector("input").value.trim();
      go("filters");
    } else if (e.target.matches("#composerForm")) {
      e.preventDefault();
      const input = e.target.querySelector("input"); const text = input.value.trim(); if (!text) return;
      const th = state.threads.find(x => x.id === state.activeThread);
      const now = new Date().toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit", hour12: false });
      th.msgs.push({ from: "me", text, time: now }); render();
      const box = document.querySelector(".messages"); if (box) box.scrollTop = box.scrollHeight;
    } else if (e.target.matches("#authForm")) {
      e.preventDefault();
      state.signedIn = true;
      state.userName = "Neighbour";
      render(); toast("Signed in for blueprint review — no phone verification recorded");
    } else if (e.target.matches("#postForm")) {
      e.preventDefault();
      if (!state.signedIn) { toast("Sign in first"); go("account"); return; }
      const photo = document.getElementById("postPhoto");
      if (!photo || !photo.files || !photo.files.length) { toast("Add your own photograph before publishing"); return; }
      const fd = new FormData(e.target);
      if (!fd.get("price") || Number(fd.get("price")) <= 0) { toast("Enter a valid price"); return; }
      /* No borrowed image, no default price, no fake distance, no unconfirmed listing in the grid. */
      toast("Preview only: server confirmation is required before a listing appears");
    }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "postPhoto" && e.target.files && e.target.files[0]) {
      const label = document.getElementById("uploadLabel");
      if (label) label.textContent = e.target.files[0].name.slice(0, 16);
    }
    const f = e.target.dataset.filter;
    if (f) { state.filters[f] = e.target.value; render(); }
  });
  document.addEventListener("input", e => {
    if (e.target.dataset.filter === "query") {
      state.filters.query = e.target.value;
      const pos = e.target.selectionStart; render();
      const again = document.querySelector('[data-filter="query"]');
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    }
  });

  render();
})();
