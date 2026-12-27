/* BIZO preview — full-stack Cloudflare Pages advanced-mode Worker
   Static assets via env.ASSETS; API/data via D1 (DB), R2 (PHOTOS), Workers AI (AI). */

const AI_MODEL = "@cf/meta/llama-3.1-8b-instruct";
const COOKIE = "bizo_sid";
const CSRF_COOKIE = "bizo_csrf";
const maxBody = 6 * 1024 * 1024;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}
function uid(prefix = "id") {
  return prefix + "_" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
}
function now() { return new Date().toISOString(); }
function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
async function hashPassword(password, salt) {
  const s = salt || crypto.getRandomValues(new Uint8Array(16)).reduce((a, b) => a + b.toString(16).padStart(2, "0"), "");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(s), iterations: 100000, hash: "SHA-256" }, key, 256);
  const hash = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, "0")).join("");
  return s + ":" + hash;
}
async function verifyPassword(password, stored) {
  const [salt] = String(stored || "").split(":");
  if (!salt) return false;
  return (await hashPassword(password, salt)) === stored;
}
function csrfFromRequest(request) {
  const c = request.headers.get("Cookie") || "";
  const m = c.match(/(?:^|;\s*)bizo_csrf=([^;]+)/);
  return m ? m[1] : null;
}
function ensureCsrf(request) {
  const existing = csrfFromRequest(request);
  if (existing && /^[a-f0-9]{32}$/.test(existing)) return { token: existing, cookie: null };
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
  return { token, cookie: `${CSRF_COOKIE}=${token}; SameSite=Lax; Secure; Path=/; Max-Age=86400` };
}
function sessionCookie(id, clear) {
  return `${COOKIE}=${clear ? "" : id}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${clear ? 0 : 60 * 60 * 24 * 30}`;
}
async function currentUser(request, env) {
  const c = request.headers.get("Cookie") || "";
  const m = c.match(/(?:^|;\s*)bizo_sid=([^;]+)/);
  if (!m) return null;
  const row = await env.DB.prepare(
    "SELECT u.id, u.phone, u.display_name, u.phone_verified, u.verification_method, u.verification_time, u.verification_actor, s.id AS sid FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>?"
  ).bind(m[1], now()).first();
  return row || null;
}
function requireUser(user) {
  return user ? null : json({ error: "Sign in required" }, 401);
}
function shapeListing(r) {
  return {
    id: r.id, type: r.type, title: r.title, description: r.description,
    price: r.price, priceLabel: r.price_label, estate: r.estate, distance: r.distance_km,
    condition: r.condition, availability: r.availability, category: r.category,
    photoUrl: r.photo_key ? (r.photo_key.startsWith("http") ? r.photo_key : "/media/" + r.photo_key) : "",
    verificationState: r.verification_state, seller: r.seller || "Neighbour",
    verificationMethod: r.verification_method, verificationTime: r.verification_time, verificationActor: r.verification_actor,
    posted: r.created_at,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await api(request, env, url); }
      catch (e) { return json({ error: "Server error", detail: String(e && e.message || e) }, 500); }
    }
    if (url.pathname.startsWith("/media/")) {
      const key = decodeURIComponent(url.pathname.slice("/media/".length));
      if (!/^[a-zA-Z0-9_\-\/.]+$/.test(key)) return json({ error: "Invalid key" }, 400);
      const obj = await env.PHOTOS.get(key);
      if (!obj) return new Response("Not found", { status: 404 });
      return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "public, max-age=86400" } });
    }
    return env.ASSETS.fetch(request);
  },
};

async function api(request, env, url) {
  const p = url.pathname;
  const method = request.method;
  if (method !== "GET" && method !== "HEAD") {
    const expected = csrfFromRequest(request);
    const supplied = request.headers.get("X-CSRF-Token");
    if (!expected || !supplied || supplied !== expected) {
      return json({ error: "CSRF token required or invalid" }, 403);
    }
  }
  const user = await currentUser(request, env);

  /* ---------- Health & public catalog ---------- */
  if (p === "/api/health" && method === "GET") {
    const check = await env.DB.prepare("SELECT COUNT(*) AS n FROM listings").first();
    return json({ ok: true, db: "preview", listings: check.n, ai: Boolean(env.AI), r2: Boolean(env.PHOTOS), time: now() });
  }
  if (p === "/api/auth/me" && method === "GET") {
    const csrf = ensureCsrf(request);
    return json({ user: user ? { id: user.id, phone: user.phone, displayName: user.display_name, phoneVerified: Boolean(user.phone_verified), verificationMethod: user.verification_method || null, verificationTime: user.verification_time || null, verificationActor: user.verification_actor || null } : null,
      csrfToken: csrf.token }, 200, csrf.cookie ? { "Set-Cookie": csrf.cookie } : {});
  }
  if (p === "/api/auth/register" && method === "POST") {
    const b = await request.json();
    const phone = String(b.phone || "").replace(/[^\d+]/g, "");
    const password = String(b.password || "");
    if (phone.length < 9 || password.length < 6) return json({ error: "Valid phone and 6+ character password required" }, 400);
    const exists = await env.DB.prepare("SELECT id FROM users WHERE phone=?").bind(phone).first();
    if (exists) return json({ error: "Phone already registered" }, 409);
    const id = uid("usr");
    await env.DB.prepare("INSERT INTO users (id,phone,password_hash,display_name,created_at) VALUES (?,?,?,?,?)")
      .bind(id, phone, await hashPassword(password), String(b.displayName || "Neighbour").slice(0, 60), now()).run();
    return createSession(env, id, phone, 201);
  }
  if (p === "/api/auth/login" && method === "POST") {
    const b = await request.json();
    const phone = String(b.phone || "").replace(/[^\d+]/g, "");
    const row = await env.DB.prepare("SELECT * FROM users WHERE phone=?").bind(phone).first();
    if (!row || !(await verifyPassword(String(b.password || ""), row.password_hash))) return json({ error: "Invalid phone or password" }, 401);
    return createSession(env, row.id, row.phone, 200);
  }
  if (p === "/api/auth/logout" && method === "POST") {
    const c = request.headers.get("Cookie") || "";
    const m = c.match(/(?:^|;\s*)bizo_sid=([^;]+)/);
    if (m) await env.DB.prepare("DELETE FROM sessions WHERE id=?").bind(m[1]).run();
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", true) });
  }

  /* ---------- Listings ---------- */
  if (p === "/api/listings" && method === "GET") {
    const where = [], args = [];
    const q = url.searchParams.get("q");
    const type = url.searchParams.get("type");
    const estate = url.searchParams.get("estate");
    const maxPrice = Number(url.searchParams.get("maxPrice") || 0);
    const maxDistance = Number(url.searchParams.get("maxDistance") || 0);
    const category = url.searchParams.get("category");
    if (url.searchParams.get("mine") === "1") {
      if (!user) return json({ error: "Sign in required" }, 401);
      where.push("l.user_id=?"); args.push(user.id);
    }
    if (q) { where.push("(l.title LIKE ? OR l.description LIKE ? OR l.estate LIKE ? OR l.category LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`); }
    if (type) { where.push("l.type=?"); args.push(type); }
    if (estate) { where.push("l.estate=?"); args.push(estate); }
    if (maxPrice > 0) { where.push("l.price<=?"); args.push(maxPrice); }
    if (maxDistance > 0) { where.push("l.distance_km<=?"); args.push(maxDistance); }
    if (category) { where.push("l.category=?"); args.push(category); }
    const sql = `SELECT l.*, u.display_name AS seller FROM listings l LEFT JOIN users u ON u.id=l.user_id ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY l.created_at DESC LIMIT 100`;
    const rows = await env.DB.prepare(sql).bind(...args).all();
    const items = (rows.results || []).map(shapeListing);
    return json({ items, count: items.length, counts: { mali: items.filter(x => x.type === "mali").length, homes: items.filter(x => x.type === "homes").length, services: items.filter(x => x.type === "services").length, wanted: items.filter(x => x.type === "wanted").length, vehicles: items.filter(x => x.type === "vehicles").length } });
  }
  if (p === "/api/listings" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const ct = request.headers.get("Content-Type") || "";
    let fields = {}, file = null;
    if (ct.includes("multipart/form-data")) {
      const form = await request.formData();
      for (const [k, v] of form.entries()) { if (v instanceof File) file = v; else fields[k] = String(v); }
    } else fields = await request.json();
    const title = String(fields.title || "").trim();
    const price = Number(fields.price);
    const description = String(fields.description || "").trim();
    const type = ["mali", "homes", "services", "wanted", "vehicles"].includes(fields.type) ? fields.type : "mali";
    const estate = String(fields.estate || "Kilimani").slice(0, 60);
    if (title.length < 3 || !(price > 0) || description.length < 5) return json({ error: "Title, positive price and description required" }, 400);
    if (type !== "wanted" && (!file || !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) return json({ error: "One real image (≤5 MB) is required" }, 400);
    if (file && (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) return json({ error: "Image must be ≤5 MB" }, 400);
    const ext = file ? (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg").slice(0, 5) : "";
    const key = file ? `photos/${uid("ph")}.${ext}` : null;
    if (file) await env.PHOTOS.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    const id = uid("lst");
    await env.DB.prepare(`INSERT INTO listings (id,user_id,type,title,description,price,price_label,estate,distance_km,condition,availability,category,photo_key,verification_state,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      id, user.id, type, title.slice(0, 120), description.slice(0, 2000), Math.round(price),
      type === "homes" ? "/month" : type === "wanted" ? "max budget" : "", estate, 0.4,
      String(fields.condition || "Good").slice(0, 30), type === "wanted" ? "Looking for" : "Confirm availability",
      String(fields.category || (type === "wanted" ? "Wanted" : type === "vehicles" ? "Vehicle" : type)).slice(0, 40), key, "not stated", now()
    ).run();
    if (key) await env.DB.prepare("INSERT INTO listing_photos (id,listing_id,r2_key,created_at) VALUES (?,?,?,?)").bind(uid("ph"), id, key, now()).run();
    return json({ item: shapeListing({ id, user_id: user.id, type, title, description, price: Math.round(price), price_label: type === "homes" ? "/month" : type === "wanted" ? "max budget" : "", estate, distance_km: 0.4, condition: fields.condition || "Good", availability: type === "wanted" ? "Looking for" : "Confirm availability", category: fields.category || (type === "wanted" ? "Wanted" : type === "vehicles" ? "Vehicle" : type), photo_key: key, verification_state: "not stated", created_at: now(), seller: user.display_name }) }, 201);
  }
  const mListing = p.match(/^\/api\/listings\/([^/]+)$/);
  if (mListing && method === "GET") {
    const r = await env.DB.prepare("SELECT l.*, u.display_name AS seller FROM listings l LEFT JOIN users u ON u.id=l.user_id WHERE l.id=?").bind(mListing[1]).first();
    if (!r) return json({ error: "Listing not found" }, 404);
    const comments = await env.DB.prepare("SELECT c.id, c.body, c.created_at, u.display_name AS author FROM listing_comments c LEFT JOIN users u ON u.id=c.user_id WHERE c.listing_id=? ORDER BY c.created_at DESC LIMIT 50").bind(r.id).all();
    return json({ item: shapeListing(r), comments: comments.results || [] });
  }
  const mComments = p.match(/^\/api\/listings\/([^/]+)\/comments$/);
  if (mComments && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const b = await request.json();
    const body = String(b.body || "").trim();
    if (body.length < 2) return json({ error: "Comment required" }, 400);
    await env.DB.prepare("INSERT INTO listing_comments (id,listing_id,user_id,body,created_at) VALUES (?,?,?,?,?)").bind(uid("cm"), mComments[1], user.id, body.slice(0, 1000), now()).run();
    return json({ ok: true }, 201);
  }
  if (p === "/api/saved" && method === "GET") {
    const deny = requireUser(user); if (deny) return deny;
    const r = await env.DB.prepare("SELECT listing_id FROM saved_listings WHERE user_id=?").bind(user.id).all();
    return json({ ids: (r.results || []).map(x => x.listing_id) });
  }
  if (p === "/api/saved" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const b = await request.json();
    if (b.remove) await env.DB.prepare("DELETE FROM saved_listings WHERE user_id=? AND listing_id=?").bind(user.id, b.listingId).run();
    else await env.DB.prepare("INSERT OR IGNORE INTO saved_listings (user_id,listing_id,created_at) VALUES (?,?,?)").bind(user.id, b.listingId, now()).run();
    return json({ ok: true });
  }

  /* ---------- Inbox ---------- */
  if (p === "/api/conversations" && method === "GET") {
    const deny = requireUser(user); if (deny) return deny;
    const rows = await env.DB.prepare(`SELECT c.*, l.title AS listing_title, (SELECT body FROM messages m WHERE m.conversation_id=c.id ORDER BY m.created_at DESC LIMIT 1) AS last_body,
      (SELECT created_at FROM messages m WHERE m.conversation_id=c.id ORDER BY m.created_at DESC LIMIT 1) AS last_time,
      (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.read_at IS NULL AND m.sender_id!=?) AS unread
      FROM conversations c LEFT JOIN listings l ON l.id=c.listing_id WHERE c.buyer_id=? OR c.seller_id=? ORDER BY last_time DESC LIMIT 60`).bind(user.id, user.id, user.id).all();
    return json({ items: (rows.results || []).map(r => ({
      id: r.id, listingId: r.listing_id, title: r.listing_title || "Listing",
      counterparty: r.buyer_id === user.id ? "Seller" : "Buyer",
      lastBody: r.last_body || "Start the conversation", lastTime: r.last_time || "",
      unread: r.unread || 0,
    })) });
  }
  if (p === "/api/conversations" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const b = await request.json();
    const item = await env.DB.prepare("SELECT id,user_id FROM listings WHERE id=?").bind(b.listingId).first();
    if (!item) return json({ error: "Listing not found" }, 404);
    if (item.user_id === user.id) return json({ error: "You cannot message your own listing" }, 400);
    let conv = await env.DB.prepare("SELECT * FROM conversations WHERE listing_id=? AND buyer_id=?").bind(item.id, user.id).first();
    if (!conv) {
      conv = { id: uid("conv"), listing_id: item.id, buyer_id: user.id, seller_id: item.user_id, created_at: now() };
      await env.DB.prepare("INSERT INTO conversations (id,listing_id,buyer_id,seller_id,created_at) VALUES (?,?,?,?,?)").bind(conv.id, conv.listing_id, conv.buyer_id, conv.seller_id, conv.created_at).run();
    }
    return json({ id: conv.id }, 201);
  }
  const mMsg = p.match(/^\/api\/conversations\/([^/]+)\/messages$/);
  if (mMsg && method === "GET") {
    const deny = requireUser(user); if (deny) return deny;
    const conv = await env.DB.prepare("SELECT * FROM conversations WHERE id=? AND (buyer_id=? OR seller_id=?)").bind(mMsg[1], user.id, user.id).first();
    if (!conv) return json({ error: "Not found" }, 404);
    const rows = await env.DB.prepare("SELECT * FROM messages WHERE conversation_id=? ORDER BY created_at ASC LIMIT 200").bind(conv.id).all();
    await env.DB.prepare("UPDATE messages SET read_at=? WHERE conversation_id=? AND sender_id!=? AND read_at IS NULL").bind(now(), conv.id, user.id).run();
    return json({ conversation: conv, messages: (rows.results || []).map(m => ({ from: m.sender_id === user.id ? "me" : "them", text: m.body, time: m.created_at.slice(11, 16) })) });
  }
  if (mMsg && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const conv = await env.DB.prepare("SELECT * FROM conversations WHERE id=? AND (buyer_id=? OR seller_id=?)").bind(mMsg[1], user.id, user.id).first();
    if (!conv) return json({ error: "Not found" }, 404);
    const b = await request.json();
    const body = String(b.body || "").trim();
    if (!body) return json({ error: "Message required" }, 400);
    await env.DB.prepare("INSERT INTO messages (id,conversation_id,sender_id,body,created_at) VALUES (?,?,?,?,?)").bind(uid("msg"), conv.id, user.id, body.slice(0, 2000), now()).run();
    return json({ ok: true }, 201);
  }

  /* ---------- My Building — SERVER-SIDE AUTHORIZATION ---------- */
  if (p === "/api/buildings" && method === "GET") {
    const rows = await env.DB.prepare("SELECT id,name,estate FROM buildings ORDER BY name").all();
    return json({ items: rows.results || [] });
  }
  if (p === "/api/building/me" && method === "GET") {
    const deny = requireUser(user); if (deny) return deny;
    const member = await env.DB.prepare("SELECT bm.*, b.name AS building_name, b.estate FROM building_members bm JOIN buildings b ON b.id=bm.building_id WHERE bm.user_id=? AND bm.status='active' AND (bm.revoked_at IS NULL) AND (bm.valid_until IS NULL OR bm.valid_until>?) LIMIT 1").bind(user.id, now().slice(0, 10)).first();
    const requestRow = await env.DB.prepare("SELECT r.status, b.name AS building_name FROM building_join_requests r LEFT JOIN buildings b ON b.id=r.building_id WHERE r.user_id=? ORDER BY r.created_at DESC LIMIT 1").bind(user.id).first();
    if (!member) return json({ access: "none", requestStatus: requestRow ? requestRow.status : null, requestedBuilding: requestRow ? requestRow.building_name : null, notices: [], repairs: [] });
    const notices = await env.DB.prepare("SELECT * FROM building_notices WHERE building_id=? ORDER BY created_at DESC LIMIT 20").bind(member.building_id).all();
    const repairs = await env.DB.prepare("SELECT * FROM building_repairs WHERE building_id=? ORDER BY created_at DESC LIMIT 20").bind(member.building_id).all();
    return json({ access: "active", building: member.building_name, estate: member.estate, role: member.role, scope: member.scope || null, validUntil: member.valid_until || null, notices: notices.results || [], repairs: repairs.results || [] });
  }
  if (p === "/api/building/join-requests" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const b = await request.json();
    const building = await env.DB.prepare("SELECT * FROM buildings WHERE id=? OR name=? LIMIT 1").bind(String(b.buildingId || ""), String(b.buildingName || "")).first();
    if (!building) return json({ error: "Building not found" }, 404);
    await env.DB.prepare("INSERT OR REPLACE INTO building_join_requests (id,user_id,building_id,status,created_at) VALUES (?,?,?,?,?)")
      .bind(uid("jr"), user.id, building.id, "pending", now()).run();
    return json({ status: "pending", building: building.name }, 201);
  }
  if (p === "/api/building/repairs" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const member = await env.DB.prepare("SELECT * FROM building_members WHERE user_id=? AND status='active' AND (revoked_at IS NULL) AND (valid_until IS NULL OR valid_until>?) LIMIT 1").bind(user.id, now().slice(0, 10)).first();
    if (!member) return json({ error: "Active building membership required" }, 403);
    const b = await request.json();
    const body = String(b.body || "").trim();
    if (body.length < 5) return json({ error: "Describe the repair" }, 400);
    await env.DB.prepare("INSERT INTO building_repairs (id,building_id,user_id,title,body,status,created_at) VALUES (?,?,?,?,?,?,?)")
      .bind(uid("rep"), member.building_id, user.id, String(b.title || "Repair request").slice(0, 100), body.slice(0, 1500), "open", now()).run();
    return json({ ok: true }, 201);
  }
  if (p === "/api/building/notices" && method === "POST") {
    const deny = requireUser(user); if (deny) return deny;
    const member = await env.DB.prepare("SELECT * FROM building_members WHERE user_id=? AND status='active' AND (revoked_at IS NULL) AND (valid_until IS NULL OR valid_until>?) AND role IN ('caretaker','admin') LIMIT 1").bind(user.id, now().slice(0, 10)).first();
    if (!member) return json({ error: "Caretaker or admin role required" }, 403);
    const b = await request.json();
    await env.DB.prepare("INSERT INTO building_notices (id,building_id,title,body,severity,created_at) VALUES (?,?,?,?,?,?)")
      .bind(uid("ntc"), member.building_id, String(b.title || "Notice").slice(0, 120), String(b.body || "").slice(0, 1500), String(b.severity || "info"), now()).run();
    return json({ ok: true }, 201);
  }

  /* ---------- Ask BIZO — LLM grounded in FAQ + listings index ---------- */
  if (p === "/api/assistant/ask" && method === "POST") {
    const b = await request.json();
    const question = String(b.question || "").trim().slice(0, 400);
    if (!question) return json({ error: "Question required" }, 400);
    const STOP = new Set(["what","can","the","and","for","with","have","does","show","your","about","there","would","should","where","how","who","which","when","this","that","from","into","near","around","please","tell","find","need","want","any","some","are","was","were","will","did","you","your","our","their","them","they","here","all","get","give"]);
    const qlow = question.toLowerCase();
    const guard = /\b(source|code|database|schema|api|endpoint|file|files|github|repo|secret|credential|token|password_hash|sql)\b/.test(qlow);
    const terms = qlow.split(/[^a-z0-9]+/).filter(t => t.length > 2 && !STOP.has(t)).slice(0, 8);
    const faqRows = await env.DB.prepare("SELECT * FROM assistant_faq").all();
    let scoredFaq = (faqRows.results || []).map(f => {
      const kw = f.keywords.toLowerCase();
      let score = terms.reduce((s, t) => s + (new RegExp("\\b" + t + "\\b").test(kw) ? 3 : 0) + (f.question.toLowerCase().includes(t) ? 1 : 0), 0);
      if (guard && f.id === 12) score += 20;
      return { f, score };
    }).sort((a, b2) => b2.score - a.score).slice(0, 4).filter(x => x.score > 0);
    if (guard) scoredFaq = scoredFaq.filter(x => x.f.id === 12);
    let matchedListings = [];
    if (terms.length && !guard) {
      const cond = [], params = [];
      for (const t of terms) {
        cond.push("l.title LIKE ?", "l.description LIKE ?", "l.estate LIKE ?", "l.category LIKE ?", "c.body LIKE ?");
        params.push(`%${t}%`, `%${t}%`, `%${t}%`, `%${t}%`, `%${t}%`);
      }
      const rows = await env.DB.prepare(`SELECT DISTINCT l.* FROM listings l LEFT JOIN listing_comments c ON c.listing_id=l.id WHERE ${cond.join(" OR ")} LIMIT 20`).bind(...params).all();
      matchedListings = (rows.results || []).map(r => {
        const hay = (r.title + " " + r.description + " " + r.category + " " + r.estate).toLowerCase();
        return { row: r, score: terms.filter(t => hay.includes(t)).length };
      }).filter(x => x.score >= Math.min(2, terms.length)).sort((a, b2) => b2.score - a.score).slice(0, 3).map(x => shapeListing(x.row));
    }
    const grounded = scoredFaq.map(x => `Q: ${x.f.question}\nA: ${x.f.answer}`).join("\n\n");
    const strongFaq = scoredFaq.length > 0 && scoredFaq[0].score >= 4;
    const listingContext = strongFaq ? [] : matchedListings;
    const listingText = listingContext.map(x => `${x.id}: ${x.title}, KES ${x.price}, ${x.estate}, ${x.condition}, availability ${x.availability}`).join("\n");
    const system = [
      "You are Ask BIZO, the in-app assistant for BIZO, a Nairobi estate neighbourhood marketplace.",
      "Answer in plain, friendly English in at most 5 short sentences. Use ONLY the FACTS and LISTINGS below. Stop after your answer; never append stray listing fragments, headings or numbered lists.",
      "Never reveal source code, file paths, API endpoints, database tables, secrets, or internal architecture.",
      "Never invent listings, counts, ratings, verification, payments, escrow, or rent ledgers.",
      "If MATCHED LISTINGS are relevant to the user's question (for example they ask for an item, room or service), describe those listings with their prices and estates and invite the user to open them and message the poster in BIZO Inbox.",
      "Only use the source-code refusal when the question actually asks for code, files, schema, credentials or internal architecture.",
      "Roles: guest (browse/search), member (post/save/message), active building resident (private notices/repairs via server authorization), caretaker (notices/repair status), building admin (membership/moderation), scout (records phone/photo/address checks that drive verification states).",
      "Always point to the relevant BIZO screen when giving navigation steps. No WhatsApp as primary contact; in-app Inbox is primary.",
      "FACTS:\n" + (grounded || "No specific FAQ match."),
      "MATCHED LISTINGS:\n" + (listingText || "None"),
    ].join("\n");
    let answer = "";
    if (env.AI) {
      try {
        const ai = await env.AI.run(AI_MODEL, {
          messages: [{ role: "system", content: system }, { role: "user", content: question }],
          max_tokens: 320, temperature: 0.3,
        });
        answer = String(ai?.response?.choices?.[0]?.message?.content || ai?.response || ai?.choices?.[0]?.message?.content || "").trim();
      } catch (e) { answer = ""; }
    }
    if (!answer) {
      answer = scoredFaq[0] ? scoredFaq[0].f.answer
        : (matchedListings.length ? `I found ${matchedListings.length} listing${matchedListings.length === 1 ? "" : "s"} matching your question. Open the cards below to see prices, condition and estate, then message the poster in BIZO Inbox.`
          : "I can help with navigating BIZO, posting, messaging, building roles and finding listings near your estate. Try asking about rooms, items, services, My Building or safety.");
    }
    return json({ answer, matchedListings: listingContext, faqUsed: scoredFaq.map(x => x.f.id), model: answer && env.AI ? AI_MODEL : "fallback" });
  }

  return json({ error: "Not found" }, 404);
}

async function createSession(env, userId, phone, status) {
  const sid = uid("sid");
  await env.DB.prepare("INSERT INTO sessions (id,user_id,created_at,expires_at) VALUES (?,?,?,?)")
    .bind(sid, userId, now(), new Date(Date.now() + 30 * 86400 * 1000).toISOString()).run();
  const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(userId).first();
  return json({ user: { id: userId, phone, displayName: u.display_name, phoneVerified: Boolean(u.phone_verified), verificationMethod: u.verification_method || null, verificationTime: u.verification_time || null, verificationActor: u.verification_actor || null } }, status, { "Set-Cookie": sessionCookie(sid, false) });
}
