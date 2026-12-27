/* BIZO — Visual Blueprint prototype
   Photography-first, rounded mobile-app language. In-memory demo only. */

(function () {
  "use strict";

  const ESTATES = ["Kilimani", "Kileleshwa", "Westlands", "South C", "Buruburu"];
  const A = "assets/";
  function asset(name) { return (window.BIZO_IMAGES && window.BIZO_IMAGES[name]) || A + name; }

  const LISTINGS = [
    { id: "m1", type: "mali", title: 'Samsung 55" Crystal UHD TV', price: 28500, priceLabel: "", estate: "Kilimani", distance: 0.45, condition: "Like new", seller: "Wanjiru M.", verified: true, posted: "2 hours ago", img: asset("smart_tv.jpg"), details: "Full smart TV with remote and wall bracket. Bought 8 months ago, original box available. Selling because upgrading size.", availability: "Available", category: "Electronics", cat: "All" },
    { id: "m2", type: "mali", title: "Oak 3-seater sofa, warm beige", price: 18000, priceLabel: "", estate: "Kilimani", distance: 0.6, condition: "Good", seller: "David K.", verified: true, posted: "5 hours ago", img: asset("oak_sofa.jpg"), details: "Solid wood frame, clean fabric, no stains. Pickup in Kilimani; buyer arranges transport.", availability: "Available", category: "Furniture", cat: "Furniture" },
    { id: "m3", type: "mali", title: "Front-load washing machine 7kg", price: 22000, priceLabel: "", estate: "Kileleshwa", distance: 2.4, condition: "Good", seller: "Amina H.", verified: true, posted: "1 day ago", img: asset("washing_machine.jpg"), details: "Working well, serviced in October. Comes with water inlet hose.", availability: "Available", category: "Appliances", cat: "Appliances" },
    { id: "m4", type: "mali", title: "Bluetooth speaker + headphones", price: 9200, priceLabel: "", estate: "Kilimani", distance: 0.5, condition: "Like new", seller: "Kevin N.", verified: true, posted: "6 hours ago", img: asset("audio_gear.jpg"), details: "Portable speaker with great battery life plus over-ear headphones, both in excellent condition.", availability: "Available", category: "Electronics", cat: "Electronics" },
    { id: "h1", type: "homes", title: "1-bedroom furnished apartment", price: 45000, priceLabel: "/month", estate: "Kilimani", distance: 0.9, condition: "Furnished", seller: "Kilimani Heights", verified: true, posted: "Today", img: asset("kilimani_room.jpg"), details: "Bright 1-bedroom on the 3rd floor, water and garbage included. Secure building with caretaker.", availability: "Available now", category: "Apartment", cat: "Apartments", specs: "1 bed · 1 bath · 58 sqm" },
    { id: "h2", type: "homes", title: "Master room with balcony", price: 22000, priceLabel: "/month", estate: "Kileleshwa", distance: 2.1, condition: "Room", seller: "Grace M.", verified: true, posted: "1 day ago", img: asset("master_room.jpg"), details: "Spacious room in a 3-bedroom apartment, shared kitchen, own balcony. Quiet street.", availability: "From 5 Jan", category: "Room", cat: "Rooms", specs: "1 room · shared bath · balcony" },
    { id: "h3", type: "homes", title: "Studio apartment near Yaya Centre", price: 32000, priceLabel: "/month", estate: "Kilimani", distance: 1.4, condition: "Studio", seller: "Samuel R.", verified: true, posted: "2 days ago", img: asset("kilimani_room.jpg"), details: "Open-plan studio, tiled floor, ample storage. Walking distance to shops and matatu stage.", availability: "Available now", category: "Studio", cat: "Studios", specs: "Studio · 1 bath · 40 sqm" },
    { id: "s1", type: "services", title: "Fundi — plumbing & leak repairs", price: 1500, priceLabel: "call-out", estate: "Kilimani", distance: 1.0, condition: "Phone verified", seller: "Joseph Mwangi", verified: true, posted: "Active today", img: asset("fundi_portrait.jpg"), details: "Pipe leaks, taps, toilets, water heaters and general plumbing for homes in Kilimani and Kileleshwa.", availability: "Available today", category: "Plumbing", cat: "All" },
    { id: "s2", type: "services", title: "House cleaning & ironing", price: 1200, priceLabel: "/visit", estate: "Kilimani", distance: 0.6, condition: "Phone verified", seller: "Esther W.", verified: true, posted: "Active today", img: "", details: "Regular and one-off cleaning, laundry and ironing. Supplies provided on request.", availability: "Mon–Sat", category: "Cleaning", cat: "All" }
  ];

  const state = {
    page: "discover",
    estate: "Kilimani",
    filters: { query: "", estate: "", distance: "", price: "", category: "", posted: "", condition: "", availability: "", seller: "" },
    chips: {},
    saved: new Set(["m1"]),
    selectedId: "m1",
    postCategory: "mali",
    signedIn: false,
    residentPreview: false,
    activeThread: "t1",
    threads: [
      { id: "t1", listingId: "m1", seller: "Wanjiru M.", title: 'Samsung 55" Crystal UHD TV', unread: 1, msgs: [
        { from: "me", text: "Hi Wanjiru, is the TV still available? Can I view it this weekend?", time: "10:14" },
        { from: "them", text: "Yes it is. Saturday afternoon works well, I'm near Argwings Kodhek.", time: "10:22" }
      ] },
      { id: "t2", listingId: "s1", seller: "Joseph Mwangi", title: "Fundi — plumbing & leak repairs", unread: 0, msgs: [
        { from: "me", text: "Hello Joseph, I have a slow leak under the kitchen sink.", time: "Yesterday" },
        { from: "them", text: "Noted. I can come tomorrow around 10am, please share the building name.", time: "Yesterday" }
      ] }
    ]
  };

  const ICONS = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M20.8 8.6c0 4.5-8.8 10-8.8 10s-8.8-5.5-8.8-10a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/></svg>',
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
    groups: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5"/><path d="M16 5a3 3 0 0 1 0 6M18 15c2 .5 3.5 2 3.5 5"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    qr: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/></svg>'
  };

  const SERVICE_TILES = [
    ["Plumbing", ICONS.wrench], ["Cleaning", ICONS.spark], ["Electrical", ICONS.bolt],
    ["Appliance repair", ICONS.settings], ["Safety", ICONS.shield], ["Events", ICONS.calendar],
    ["Notices", ICONS.bell], ["Discussions", ICONS.chat], ["Rules & docs", ICONS.doc]
  ];

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function money(n) { return "KES " + Number(n).toLocaleString("en-KE"); }
  function dist(km) { return km < 1 ? Math.round(km * 1000) + "m" : km.toFixed(1) + " km"; }
  function getListing(id) { return LISTINGS.find(l => l.id === id) || LISTINGS[0]; }
  function avatar(item) {
    return item.img
      ? `<img class="avatar" src="${item.img}" alt="" loading="lazy" />`
      : `<span class="avatar-initial">${esc(item.seller.charAt(0))}</span>`;
  }

  function searchPill(placeholder, filterPage) {
    return `<form class="search-pill" data-action="search-form">
      ${ICONS.search}
      <input type="search" name="q" value="${esc(state.filters.query)}" placeholder="${esc(placeholder)}" aria-label="Search" />
      <button type="submit" class="filter-btn" data-goto="${filterPage || "filters"}" aria-label="Filters">${ICONS.sliders}</button>
    </form>`;
  }
  function pills(items, activeKey, key) {
    return `<div class="pills">${items.map(([label, val]) =>
      `<button type="button" class="pill ${state.chips[key] === val ? "is-active" : ""}" data-action="chip" data-key="${key}" data-value="${esc(val)}">${esc(label)}</button>`
    ).join("")}</div>`;
  }
  function heartBtn(item) {
    const s = state.saved.has(item.id);
    return `<button type="button" class="heart ${s ? "is-saved" : ""}" data-action="save" data-id="${item.id}" aria-label="Save">${ICONS.heart}</button>`;
  }
  function shareBtn(item, compact) {
    return `<button type="button" class="share-btn ${compact ? "icon-only" : ""}" data-action="share" data-id="${item.id}" aria-label="Share ${esc(item.title)}">${ICONS.share}${compact ? "" : "<span>Share</span>"}</button>`;
  }
  function photoCard(item) {
    return `<article class="photo-card">
      <div class="media">
        <img src="${item.img}" alt="${esc(item.title)}" loading="lazy" />
        ${heartBtn(item)}
        <span class="badge-cond">${esc(item.condition)}</span>
      </div>
      <div class="pcard-body">
        <button type="button" class="pcard-title" data-action="open" data-id="${item.id}">${esc(item.title)}</button>
        <div class="pcard-price">${money(item.price)} <small>${esc(item.priceLabel)}</small></div>
        <div class="pcard-meta"><span class="dot-live"></span>${esc(item.estate)} · ${dist(item.distance)}</div>
        <div class="pcard-seller">${item.verified ? '<span class="verified-tag" style="margin:0;">✓</span>' : ""}<b>${esc(item.seller)}</b>${shareBtn(item, true)}</div>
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
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
        ${shareBtn(item, true)}
        <button type="button" class="round-action" data-action="open" data-id="${item.id}" aria-label="View listing" style="width:28px;height:28px;border:1px solid var(--line);">${ICONS.chev}</button>
      </div>
    </div>`;
  }

  function renderDiscover() {
    const nearby = LISTINGS.filter(l => l.distance <= 2.5).slice(0, 5);
    const shopItems = LISTINGS.filter(l => l.type === "mali");
    const cat = state.chips.discoverCat || "All";
    const grid = cat === "All" ? shopItems : shopItems.filter(l => l.cat === cat);
    return `
      <div class="greeting">
        <div><h1>Karibu, Masinde</h1><div class="sub">${ICONS.pin} ${esc(state.estate)}, Nairobi · <span class="dot-live"></span> ${grid.length + 5} listings nearby</div></div>
      </div>
      ${searchPill("Search rooms, items, fundis...", "filters")}
      ${pills([["Nearby now", "near"], ["Available today", "today"], ["Under KES 20k", "20k"], ["All filters", "filters"]], "", "")}
      ${catCountGrid()}

      <div class="section-head"><h2>Items you'll love</h2><span class="more" data-page="mali">See all →</span></div>
      <div class="section-sub"><span class="dot-live"></span>Available near you now</div>
      <div class="nearby-row">${nearby.map(i => `<article class="nearby-card">
        <button type="button" style="display:block;width:100%;text-align:left;" data-action="open" data-id="${i.id}">
          <img class="img" src="${i.img}" alt="${esc(i.title)}" loading="lazy" />
          <div class="body"><div class="title">${esc(i.title)}</div><div class="price">${money(i.price)}</div><div class="dist"><span class="dot-live"></span>${dist(i.distance)} · ${esc(i.estate)}</div></div>
        </button>
        ${shareBtn(i, true)}
      </article>`).join("")}</div>

      <div class="promo-market">
        <img src="${asset("nairobi_market.jpg")}" alt="Nairobi neighbourhood market" />
        <div class="promo-copy">
          <div class="eyebrow">Made for Nairobi estates</div>
          <h2>Your neighbourhood, all in one place.</h2>
          <button type="button" class="pill-cta" data-page="post">Post something ${ICONS.arrow}</button>
        </div>
      </div>

      <div class="section-head"><h2>Shop all categories</h2><span class="more" data-page="mali">Mali Mali →</span></div>
      ${pills([["All", "All"], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], state.chips.discoverCat, "discoverCat")}
      <div class="photo-grid">${grid.map(photoCard).join("")}</div>

      <div class="section-head"><h2>Homes & services near you</h2><span class="more" data-page="homes">Explore →</span></div>
      ${[LISTINGS[4], LISTINGS[7]].map(listRow).join("")}
      ${trustStrip()}
    `;
  }

  function renderMali() {
    const cat = state.chips.maliCat || "All";
    let items = LISTINGS.filter(l => l.type === "mali");
    if (cat !== "All") items = items.filter(l => l.cat === cat);
    for (const [k, v] of Object.entries(state.chips)) {
      if (k === "maliPrice") items = items.filter(l => l.price <= Number(v));
      if (k === "maliNear") items = items.filter(l => l.distance <= Number(v));
    }
    return `
      ${lagosBand()}
      ${searchPill("Search items for sale...", "filters")}
      ${pills([["All", "All"], ["Furniture", "Furniture"], ["Electronics", "Electronics"], ["Appliances", "Appliances"]], state.chips.maliCat, "maliCat")}
      ${pills([["Nearby ≤1 km", "1"], ["Under KES 20k", "20000"], ["Clear", ""]], state.chips.maliPrice, "maliPrice")}
      ${catCountGrid()}
      <div class="section-head"><h2>Fresh on the market</h2><span class="more" data-page="post">Post an item →</span></div>
      <div class="section-sub">${items.length} listings around ${esc(state.estate)} · clear prices, condition and distance</div>
      ${items.length ? `<div class="photo-grid">${items.map(photoCard).join("")}</div>`
        : `<div class="empty"><h3>No items match</h3><p>Try clearing a filter.</p><button type="button" class="pill is-active" data-action="clear-chips">Clear filters</button></div>`}
      ${trustStrip()}
    `;
  }

  function renderHomes() {
    const cat = state.chips.homesCat || "All";
    let items = LISTINGS.filter(l => l.type === "homes");
    if (cat !== "All") items = items.filter(l => l.cat === cat);
    const hero = items[0];
    return `
      <div class="greeting"><div><h1>Homes</h1><div class="sub">${ICONS.pin} Rooms, studios & apartments around ${esc(state.estate)}</div></div></div>
      ${searchPill("Search by estate, rent or room type...", "filters")}
      ${pills([["All", "All"], ["Rooms", "Rooms"], ["Studios", "Studios"], ["Apartments", "Apartments"], ["Filters", "filters"]], state.chips.homesCat, "homesCat")}
      ${hero ? `<article class="hero-property">
        <div class="hero-img"><img src="${hero.img}" alt="${esc(hero.title)}" /><span class="hero-overlay-price">${money(hero.price)} /mo</span></div>
        <div class="hero-body">
          <div class="section-sub" style="margin:0 0 6px;"><span class="dot-live"></span>For rent · Available now</div>
          <button type="button" class="pcard-title" style="font-size:19px;" data-action="open" data-id="${hero.id}">${esc(hero.title)}</button>
          <div class="specs"><span>${ICONS.home} ${esc(hero.specs)}</span><span>${ICONS.pin} ${esc(hero.estate)} · ${dist(hero.distance)}</span></div>
          <div style="display:flex;gap:8px;margin-top:14px;align-items:center;"><button type="button" class="cta-main" style="padding:11px;" data-action="open" data-id="${hero.id}">View details</button>${heartBtn(hero)}${shareBtn(hero)}</div>
        </div>
      </article>` : ""}
      <div class="section-head"><h2>More places nearby</h2><span class="more" data-page="filters">Filter →</span></div>
      ${items.slice(1).map(listRow).join("") || '<div class="empty"><p>No places match this category.</p></div>'}
    `;
  }

  function renderServices() {
    return `
      <div class="greeting"><div><h1>Services</h1><div class="sub">${ICONS.pin} Trusted local providers near ${esc(state.estate)}</div></div></div>
      <div class="banner"><div><div class="label">My requests</div><h3>2 open enquiries</h3><p>Plumbing and appliance repair</p></div><span class="arrow" data-page="inbox">${ICONS.chev}</span></div>
      ${searchPill("Search for a service...", "filters")}
      ${pills([["All", "All"], ["Service", "Service"], ["Booking", "Booking"]], "", "servTab")}
      <div class="tile-grid">${SERVICE_TILES.map(([name, icon]) =>
        `<button type="button" class="tile" data-action="toast" data-msg="${esc(name)} providers around ${esc(state.estate)}"><span class="tile-icon">${icon}</span><b>${esc(name)}</b></button>`
      ).join("")}</div>
      <div class="section-head"><h2>Providers near you</h2></div>
      ${LISTINGS.filter(l => l.type === "services").map(listRow).join("")}
    `;
  }

  function renderInbox() {
    return `
      <div class="greeting"><div><h1>Inbox</h1><div class="sub">Conversations stay on BIZO with listing context</div></div></div>
      <div class="tab-counts">
        <button type="button" class="tab-count is-active">All <em>${state.threads.length}</em></button>
        <button type="button" class="tab-count" data-action="toast" data-msg="Unread filter is a blueprint interaction.">Unread <em>1</em></button>
        <button type="button" class="tab-count" data-action="toast" data-msg="Requests filter is a blueprint interaction.">Requests <em>1</em></button>
      </div>
      ${searchPill("Search by person or listing...", "inbox")}
      <div class="chat-list">${state.threads.map(t => {
        const last = t.msgs[t.msgs.length - 1];
        return `<button type="button" class="chat-item ${state.activeThread === t.id && state.page === "thread" ? "is-active" : ""}" data-action="thread" data-id="${t.id}">
          <span class="avatar-initial">${esc(t.seller.charAt(0))}</span>
          <div class="body"><div class="top"><b>${esc(t.seller)}</b><small>${esc(last.time)}</small></div>
          <div class="sub">${esc(t.title)}</div><div class="msg">${esc(last.text)}</div></div>
          ${t.unread ? `<span class="unread">${t.unread}</span>` : ""}
        </button>`;
      }).join("")}</div>
    `;
  }

  function renderThread() {
    const t = state.threads.find(x => x.id === state.activeThread) || state.threads[0];
    const item = getListing(t.listingId);
    return `
      <div style="display:flex;align-items:center;gap:10px;margin:8px 0 12px;">
        <button type="button" class="round-action" data-page="inbox" aria-label="Back">${ICONS.back}</button>
        <div style="flex:1;"><div style="font-size:15px;font-weight:800;">${esc(t.seller)}</div><div style="font-size:11px;color:var(--muted);">${esc(t.title)}</div></div>
        <button type="button" class="round-action" data-action="open" data-id="${item.id}" aria-label="View listing">${ICONS.home}</button>
      </div>
      <div class="messages">${t.msgs.map(m => `<div class="bubble ${m.from}">${esc(m.text)}<time>${esc(m.time)}</time></div>`).join("")}</div>
      <form class="composer" id="composerForm"><input type="text" name="message" placeholder="Message ${esc(t.seller.split(" ")[0])}..." autocomplete="off" required /><button type="submit" aria-label="Send">${ICONS.send}</button></form>
      <div class="safety" style="margin-top:14px;">Keep conversations in BIZO Inbox. Meet around the estate in a public place. Report and block are available on every conversation.</div>
    `;
  }

  function renderListing() {
    const item = getListing(state.selectedId);
    return `
      <div class="detail-hero">
        <img src="${item.img}" alt="${esc(item.title)}" />
        <button type="button" class="detail-back" data-action="back" aria-label="Back">${ICONS.back}</button>
        <div class="detail-heart">${heartBtn(item)}</div>
      </div>
      <div class="detail-title-row"><h1>${esc(item.title)}</h1><div class="detail-price">${money(item.price)} <small>${esc(item.priceLabel)}</small></div></div>
      <div class="chip-row"><span class="mini-chip">${esc(item.category)}</span><span class="mini-chip">${esc(item.condition)}</span><span class="mini-chip">${esc(item.availability)}</span></div>
      <div class="section-sub"><span class="dot-live"></span>${esc(item.estate)} · ${dist(item.distance)} away · ${esc(item.posted)}</div>
      <div class="card-surface"><h3>Details</h3><p>${esc(item.details)}</p></div>
      <div class="card-surface seller-row">${avatar(item)}<div><h3 style="margin:0;">${esc(item.seller)}</h3><div class="verified-tag">${item.verified ? "✓ Phone number verified" : "Not yet phone verified"}</div></div></div>
      <div class="sticky-cta"><button type="button" class="cta-main" data-action="message" data-id="${item.id}">Message ${esc(item.seller.split(" ")[0])}</button>${heartBtn(item)}${shareBtn(item, true)}</div>
      <div class="safety">Safety: keep chat in BIZO Inbox, meet in a public place and check the item or room before paying.</div>
    `;
  }

  function renderPost() {
    const dynamic = state.postCategory === "mali"
      ? `<div class="form-row"><div class="field"><label>Price (KES)</label><input type="number" placeholder="18000" /></div><div class="field"><label>Condition</label><select><option>Like new</option><option>Good</option><option>Fair</option></select></div></div>`
      : state.postCategory === "homes"
      ? `<div class="form-row"><div class="field"><label>Monthly rent (KES)</label><input type="number" placeholder="25000" /></div><div class="field"><label>Type</label><select><option>Room</option><option>Studio</option><option>1-bedroom</option></select></div></div>`
      : `<div class="form-row"><div class="field"><label>Trade</label><select><option>Plumbing</option><option>Electrical</option><option>Cleaning</option><option>Appliance repair</option></select></div><div class="field"><label>Charge (KES)</label><input type="text" placeholder="1500 call-out" /></div></div>`;
    return `
      <div class="greeting"><div><h1>Post on BIZO</h1><div class="sub">One entry point · a form that fits your category</div></div></div>
      ${pills([["Item for sale", "mali"], ["Room or rental", "homes"], ["Service", "services"]], state.postCategory, "postCat")}
      <form class="form-card" id="postForm">
        <div class="field"><label>Photos</label><div class="upload-row">
          <label class="upload-box">${ICONS.plus}<span>Add photo</span><input type="file" accept="image/*" multiple hidden /></label>
          <div class="upload-box" style="opacity:.55">Add photo</div><div class="upload-box" style="opacity:.35">Add photo</div>
        </div><small>Real listing photographs are required at implementation. This blueprint only simulates selection.</small></div>
        <div class="field"><label>Title</label><input type="text" name="title" required placeholder="What are you posting?" /></div>
        ${dynamic}
        <div class="field"><label>Estate</label><select name="estate">${ESTATES.map(e => `<option ${e === state.estate ? "selected" : ""}>${e}</option>`).join("")}</select></div>
        <div class="field"><label>Description</label><textarea name="details" rows="3" placeholder="Give neighbours the details they need."></textarea></div>
        <button type="submit" class="cta-main btn-block">Publish listing</button>
      </form>
      <div class="card-surface"><h3>Posting & trust</h3><p>Eligibility and verification vary by listing type and risk. Phone verification comes first; badges show only what BIZO has verified. Buyers contact you in BIZO Inbox.</p></div>
    `;
  }

  function renderFilters() {
    const bars = [22,35,28,52,44,68,60,82,74,56,42,30,20];
    return `
      <div style="display:flex;align-items:center;gap:10px;margin:8px 0 14px;"><button type="button" class="round-action" data-action="back" aria-label="Back">${ICONS.back}</button><h1 style="font-size:21px;font-weight:800;margin:0;">Filters</h1></div>
      <div class="card-surface"><h3>Price</h3><p style="margin-bottom:10px;">KES 1,500 – 50,000</p>
        <div class="range-bars">${bars.map((h, i) => `<i class="${i >= 2 && i <= 11 ? "on" : ""}" style="height:${h}%"></i>`).join("")}</div>
        <div class="range-track"><span></span><span></span></div>
      </div>
      <div class="card-surface"><h3>Move-in / availability</h3><p style="margin-bottom:10px;">Choose a date to see listings available on or before it</p><button type="button" class="pill" data-action="toast" data-msg="Date picker opens here.">Open calendar</button></div>
      <div class="card-surface"><h3>Beds & baths</h3>
        <div style="font-size:11px;font-weight:800;color:var(--muted);margin:10px 0 7px;">Beds</div>
        <div class="chip-row" style="margin:0 0 10px;">${["1","2","3","4+","Studio"].map((v,i) => `<button type="button" class="pill ${i === 3 ? "is-active" : ""}" data-action="toast" data-msg="${v} beds filter">${v}</button>`).join("")}</div>
        <div style="font-size:11px;font-weight:800;color:var(--muted);margin:0 0 7px;">Baths</div>
        <div class="chip-row" style="margin:0;">${["1","2","3","4+"].map((v,i) => `<button type="button" class="pill ${i === 1 ? "is-active" : ""}" data-action="toast" data-msg="${v} baths filter">${v}</button>`).join("")}</div>
      </div>
      <div class="card-surface"><h3>Estate & distance</h3><div class="chip-row" style="margin:10px 0 0;">${ESTATES.map((e,i) => `<button type="button" class="pill ${e === state.estate ? "is-active" : ""}" data-action="estate-filter" data-estate="${e}">${e}</button>`).join("")}</div></div>
      <div style="display:flex;gap:10px;margin-top:14px;"><button type="button" class="pill" style="padding:13px 20px;" data-action="clear-filters">Clear all</button><button type="button" class="cta-main" data-action="toast" data-msg="Server-side filtered results would load here.">Show 248 results</button></div>
    `;
  }

  function renderMyBuilding() {
    if (!state.residentPreview) {
      return `
        <div class="greeting"><div><h1>My Building</h1><div class="sub">Private resident community</div></div></div>
        <div class="gate-card"><div class="gate-icon">${ICONS.lock}</div>
          <h2>Sign in to enter your building</h2>
          <p>Notices, repairs, resident discussions and events are private to authorised building members. Protected by server-side membership checks — not just a hidden button. Pending or declined requests cannot access private content.</p>
          <button type="button" class="cta-main" style="display:block;" data-page="account">Sign in to continue</button>
        </div>
        <div class="section-head"><h2>Inside My Building</h2></div>
        <div class="tile-grid">${[["Notices", ICONS.bell], ["Repairs", ICONS.wrench], ["Events", ICONS.calendar], ["Discussions", ICONS.chat], ["Caretaker", ICONS.user], ["Rules & docs", ICONS.doc]].map(([n, ic]) =>
          `<div class="tile"><span class="tile-icon">${ic}</span><b>${n}</b></div>`).join("")}</div>
      `;
    }
    return `
      <div style="background:var(--accent);color:var(--accent-ink);border-radius:14px;padding:9px 12px;font-size:11px;font-weight:800;margin-bottom:12px;">BLUEPRINT RESIDENT PREVIEW · Production restricts this to authorised active residents. No rent ledgers or payment features.</div>
      <div class="greeting"><div><h1>Kilimani Heights</h1><div class="sub">Apt 702 · ${esc(state.estate)}, Nairobi</div></div><span class="pill is-active" data-action="toast" data-msg="Switcher shows only buildings where you are an authorised member.">Switch</span></div>
      <div class="notice-card"><div class="notice-top"><b>Pool Maintenance Scheduled</b><span class="tag-red">Important</span></div><p>The main pool will be closed for maintenance on Saturday, March 25 from 8 AM to 4 PM.</p></div>
      <div class="notice-card"><div class="notice-top"><b>My last request</b><span class="tag-green">In progress</span></div><p>Air conditioning not working — the AC unit in my apartment has stopped cooling. Caretaker assigned.</p><button type="button" class="more" style="margin-top:8px;display:inline-block;" data-action="toast" data-msg="Opens your repair request history.">View all →</button></div>
      <div class="section-head"><h2>Services</h2></div>
      <div class="tile-grid">${[["Notices", ICONS.bell], ["Repairs", ICONS.wrench], ["Events", ICONS.calendar], ["Caretaker", ICONS.user], ["Discussions", ICONS.chat], ["Rules & docs", ICONS.doc]].map(([n, ic]) =>
        `<button type="button" class="tile" data-action="toast" data-msg="${n} section opens here for authorised residents."><span class="tile-icon">${ic}</span><b>${n}</b></button>`).join("")}</div>
    `;
  }

  function renderAccount() {
    if (!state.signedIn) {
      return `
        <div class="greeting"><div><h1>Welcome to BIZO</h1><div class="sub">Browse freely · sign in to post, message and join your building</div></div></div>
        <form class="form-card" id="authForm">
          <div class="field"><label>Phone number</label><input type="tel" placeholder="+254 7XX XXX XXX" required /><small>Phone verification is BIZO's first trust priority. Badges show only verification actually performed.</small></div>
          <div class="field"><label>Password</label><input type="password" placeholder="Enter password" required /></div>
          <button type="submit" class="cta-main btn-block">Sign in</button>
        </form>
        <div class="card-surface"><h3>Create an account</h3><p>Join neighbours selling items, letting rooms, offering services and managing their building community.</p></div>
      `;
    }
    return `
      <div class="profile-head"><span class="avatar-initial">A</span><div><h1>Amina H.</h1><div class="verified-tag">✓ Phone number verified</div></div></div>
      <div class="rows">
        <button type="button" class="row" data-action="toast" data-msg="Account settings live under the profile."><span class="ic">${ICONS.user}</span>Account <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="You have ${state.saved.size} saved listings."><span class="ic">${ICONS.heart}</span>Saved listings <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="Saved searches sit near Discover and search."><span class="ic">${ICONS.search}</span>Saved searches <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-page="mybuilding"><span class="ic">${ICONS.home}</span>My Building <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="Notifications settings."><span class="ic">${ICONS.bell}</span>Notifications <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row" data-action="toast" data-msg="Settings."><span class="ic">${ICONS.settings}</span>Settings <span class="chev">${ICONS.chev}</span></button>
        <button type="button" class="row danger" data-action="signout">Log out</button>
      </div>
    `;
  }

  function shareUrl(item) {
    const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "listing";
    return "https://bizo-web.pages.dev/l/" + slug + "-" + item.id + "?ref=share";
  }
  function openShare(id) {
    const item = getListing(id);
    const url = shareUrl(item);
    document.getElementById("shareSheet").innerHTML = `
      <div class="share-incentive">${ICONS.check}<span>Earn +2 credits when a friend views your link</span></div>
      <div class="share-preview">
        <img src="${item.img}" alt="" />
        <div class="meta"><b>${esc(item.title)}</b><div class="price">KSh ${Number(item.price).toLocaleString("en-KE")}</div><span>${esc(item.estate)} Estate</span></div>
      </div>
      <div class="share-title">Quick share</div>
      <div class="quick-grid">
        <button type="button" class="quick-tile lime" data-action="share-channel" data-channel="WhatsApp"><span class="quick-circle wa">${ICONS.chat}</span><b>WhatsApp</b></button>
        <button type="button" class="quick-tile" data-action="share-channel" data-channel="WA Groups"><span class="quick-circle wa">${ICONS.groups}</span><b>WA Groups</b></button>
        <button type="button" class="quick-tile" data-action="share-channel" data-channel="Copy Link"><span class="quick-circle link">${ICONS.copy}</span><b>Copy Link</b></button>
        <button type="button" class="quick-tile" data-action="share-channel" data-channel="More"><span class="quick-circle more">${ICONS.share}</span><b>More</b></button>
      </div>
      <button type="button" class="poster-banner" data-action="share-channel" data-channel="Gate Poster">
        <span class="poster-icon">${ICONS.qr}</span>
        <span class="body"><b>Download Gate Poster with QR</b><span>Ready to print for building gate or paste on wall</span></span>
        <span class="poster-pill">Free</span>
      </button>
      <button type="button" class="wall-row" data-action="share-channel" data-channel="My Building Wall">
        <span class="wall-icon">${ICONS.share}</span>
        <span><b>Post to My Building Wall</b><span>Saved on this device so you can share it with your building group</span></span>
      </button>
      <div class="copy-row"><input type="text" readonly value="${esc(url)}" aria-label="Share link" /><button type="button" data-action="copy-link">Copy</button></div>
    `;
    document.getElementById("sheetBackdrop").hidden = false;
  }
  function closeShare() { document.getElementById("sheetBackdrop").hidden = true; }

  function lagosBand() {
    return `<section class="lagos-band">
      <h1>Buy &amp; sell around your estate, with neighbours you know.</h1>
      <p>From Kilimani to Kileleshwa, list your item, find what you need nearby and chat directly with the seller.</p>
      <div class="lagos-features">
        <span>${ICONS.check} Free to list</span>
        <span>${ICONS.check} Chat sellers directly</span>
        <span>${ICONS.check} Every listing reviewed</span>
      </div>
    </section>`;
  }
  function catCountGrid() {
    const cats = [
      ["Mali Mali", "Items for sale", "mali", "photo-grid"],
      ["Homes", "Rooms & rentals", "homes", "photo-grid"],
      ["Services", "Fundis & providers", "services", "photo-grid"],
      ["My Building", "Residents only", "mybuilding", "photo-grid"]
    ];
    return `<div class="cat-count-grid">${cats.map(([name, sub, page]) => {
      const n = LISTINGS.filter(l => l.type === page).length;
      const count = page === "mybuilding" ? "Members only" : n + (n === 1 ? " listing" : " listings");
      return `<button type="button" class="cat-count-tile" data-page="${page}"><b>${name}</b><span>${sub} · ${count}</span></button>`;
    }).join("")}</div>`;
  }
  function trustStrip() {
    return `<div class="trust-strip">
      <div class="t-item">${ICONS.check}<b>Free to list</b><p>Post your item for free. Every listing is reviewed before it goes live.</p></div>
      <div class="t-item">${ICONS.chat}<b>Chat sellers directly</b><p>Agree the price, meet around the estate, inspect the item and pay the seller yourself.</p></div>
      <div class="t-item">${ICONS.shield}<b>Stay safe on BIZO</b><p>Keep conversations in Inbox. Report and block are available on every listing.</p></div>
    </div>`;
  }
  function footerHtml() {
    return `<footer class="bizo-footer">
      <div class="f-intro"><h3>The trusted local marketplace for new &amp; decluttered goods and homes across Nairobi.</h3>
        <p>Free to list. Browse what neighbours are selling around your estate, message sellers directly, and join your building community.</p></div>
      <div class="f-cols">
        <div class="f-col"><b>Discover</b><button type="button" data-page="discover">Browse listings</button><button type="button" data-page="mali">Featured items</button><button type="button" data-page="homes">In my city</button></div>
        <div class="f-col"><b>Buy &amp; sell</b><button type="button" data-page="post">Post an item</button><button type="button" data-page="services">Find a service</button><button type="button" data-page="inbox">My conversations</button></div>
        <div class="f-col"><b>Trust &amp; safety</b><button type="button" data-action="toast" data-msg="Safety tips: meet in a public place, inspect before paying.">Safety tips</button><button type="button" data-action="toast" data-msg="Report and block are available on every conversation and listing.">Report &amp; block</button><button type="button" data-page="mybuilding">My Building privacy</button></div>
      </div>
      <div class="f-bottom"><span>© 2026 BIZO · Bingwa Zone · Nairobi</span><span>About us · Terms &amp; conditions · Privacy policy · Marketplace policies</span></div>
    </footer>`;
  }

  function render() {
    const pages = {
      discover: renderDiscover, mali: renderMali, homes: renderHomes, services: renderServices,
      inbox: renderInbox, thread: renderThread, listing: renderListing, post: renderPost,
      filters: renderFilters, mybuilding: renderMyBuilding, account: renderAccount
    };
    document.getElementById("main").innerHTML = (pages[state.page] || renderDiscover)() + footerHtml();
    document.getElementById("estateLabel").textContent = state.estate;
    document.querySelectorAll("[data-page]").forEach(el => el.classList.toggle("is-active", el.dataset.page === state.page));
    const count = String(state.threads.length);
    document.getElementById("dnavBadge").textContent = count;
    document.getElementById("bnavBadge").textContent = count;
    const btn = document.getElementById("residentPreviewToggle");
    btn.setAttribute("aria-pressed", String(state.residentPreview));
    btn.textContent = "Resident view: " + (state.residentPreview ? "ON" : "OFF");
  }
  function toast(msg) {
    document.querySelectorAll(".toast").forEach(t => t.remove());
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3000);
  }
  function go(page) {
    state.page = page; state.chips = {}; render();
    const main = document.getElementById("main"); if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.addEventListener("click", e => {
    if (e.target.id === "sheetBackdrop") { closeShare(); return; }
    const t = e.target.closest("[data-page], [data-action], .seg-btn, #estateBtn, #residentPreviewToggle, .estate-menu button, .more");
    if (!t) { if (!e.target.closest("#estateMenu")) document.getElementById("estateMenu").hidden = true; return; }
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
      if (!m.hidden) { m.hidden = true; return; }
      m.innerHTML = ESTATES.map(x => `<button type="button" class="${x === state.estate ? "is-active" : ""}" data-estate="${x}">${x}<small>${x === state.estate ? "Selected" : "Nairobi"}</small></button>`).join("");
      m.hidden = false; return;
    }
    if (t.dataset.estate) { state.estate = t.dataset.estate; document.getElementById("estateMenu").hidden = true; render(); toast("Estate: " + state.estate); return; }
    if (t.id === "residentPreviewToggle") {
      state.residentPreview = !state.residentPreview;
      if (state.residentPreview) state.page = "mybuilding";
      render(); return;
    }
    if (t.dataset.page) { go(t.dataset.page); return; }

    const a = t.dataset.action;
    if (a === "open") { state.selectedId = t.dataset.id; go("listing"); }
    else if (a === "save") { const id = t.dataset.id; state.saved.has(id) ? state.saved.delete(id) : state.saved.add(id); render(); }
    else if (a === "chip") {
      if (t.dataset.value === "filters") { go("filters"); return; }
      const k = t.dataset.key;
      state.chips[k] === t.dataset.value ? delete state.chips[k] : state.chips[k] = t.dataset.value;
      if (k === "postCat") { state.postCategory = t.dataset.value; delete state.chips[k]; }
      render();
    }
    else if (a === "clear-chips" || a === "clear-filters") { state.chips = {}; state.filters.query = ""; render(); }
    else if (a === "message") {
      const item = getListing(t.dataset.id);
      let th = state.threads.find(x => x.listingId === item.id);
      if (!th) { th = { id: "t" + Date.now(), listingId: item.id, seller: item.seller, title: item.title, unread: 0, msgs: [{ from: "me", text: "Hi, is this still available?", time: "Now" }] }; state.threads.unshift(th); }
      state.activeThread = th.id; go("thread");
    }
    else if (a === "thread") { state.activeThread = t.dataset.id; const th = state.threads.find(x => x.id === state.activeThread); if (th) th.unread = 0; go("thread"); }
    else if (a === "back") { go("discover"); }
    else if (a === "signout") { state.signedIn = false; render(); toast("Signed out"); }
    else if (a === "estate-filter") { state.estate = t.dataset.estate; render(); }
    else if (a === "share") { openShare(t.dataset.id); }
    else if (a === "share-channel") { toast(t.dataset.channel + " share prepared in this blueprint preview"); }
    else if (a === "copy-link") {
      const input = document.querySelector(".copy-row input");
      if (input) { input.select(); try { navigator.clipboard.writeText(input.value); } catch (err) {} }
      toast("Copy the bizo-web.pages.dev link to share");
    }
    else if (a === "toast") { toast(t.dataset.msg); }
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
    } else if (e.target.matches("#authForm")) { e.preventDefault(); state.signedIn = true; render(); toast("Signed in for blueprint review"); }
    else if (e.target.matches("#postForm")) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const type = state.postCategory;
      const numeric = [...e.target.querySelectorAll('input[type="number"]')].map(i => Number(i.value) || 0)[0] || 12000;
      const imgMap = { mali: asset("oak_sofa.jpg"), homes: asset("kilimani_room.jpg"), services: asset("fundi_portrait.jpg") };
      const item = { id: "new" + Date.now(), type, title: fd.get("title") || "New listing", price: numeric,
        priceLabel: type === "homes" ? "/month" : "", estate: fd.get("estate") || state.estate,
        distance: 0.4, condition: type === "services" ? "Phone verified" : "Good", seller: "You",
        verified: false, posted: "Just now", img: imgMap[type], details: fd.get("details") || "No description yet.",
        availability: "Available", category: "New", cat: "All", specs: "New post" };
      LISTINGS.unshift(item); state.selectedId = item.id; go("listing"); toast("Published in blueprint preview");
    }
  });

  render();
})();
