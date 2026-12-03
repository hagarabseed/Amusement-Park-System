"use strict";
/* ParkPulse Ops Console — served by Spring Boot, talks to /api/v1 */
const API = "/api/v1";
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = v => "$" + Number(v ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const initials = n => String(n || "?").split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const pretty = s => String(s || "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

const ROLES = {
  MANAGER: { title: "Park Manager", email: "omar.manager@parkpulse.com", blurb: "Revenue, ride uptime and full staff governance." },
  CASHIER: { title: "Cashier", email: "khaled.cashier@parkpulse.com", blurb: "Ticketing & food court point of sale with promo quoting." },
  RIDE_OPERATOR: { title: "Ride Operator", email: "ahmed.operator@parkpulse.com", blurb: "Gate safety, height checks and maintenance flags." },
};
const DEMO_PASSWORD = "Pass@1234";
const NAV = [
  { group: "Operations", items: [
    { id: "overview", label: "Overview", hint: "Revenue & park health", roles: ["MANAGER", "CASHIER", "RIDE_OPERATOR"] },
    { id: "pos", label: "Ticketing & POS", hint: "Sell passes and food", roles: ["MANAGER", "CASHIER"] },
    { id: "gates", label: "Ride Gates", hint: "Boarding & safety", roles: ["MANAGER", "RIDE_OPERATOR"] } ] },
  { group: "Guest experience", items: [
    { id: "wallets", label: "Visitor Wallets", hint: "RFID balances", roles: ["MANAGER", "CASHIER"] } ] },
  { group: "Management", items: [
    { id: "staff", label: "Staff & Catalog", hint: "Governance", roles: ["MANAGER"] } ] },
];
const landing = r => r === "RIDE_OPERATOR" ? "gates" : r === "CASHIER" ? "pos" : "overview";
const PASSES = {
  REGULAR: { name: "Regular Pass", detail: "Full park access · 1 guest" },
  VIP_FASTPASS: { name: "VIP Fast Pass", detail: "Skip the line · priority boarding" },
  FAMILY: { name: "Family Bundle", detail: "2 adults + 2 children" },
};
const PASS_PRICE = { REGULAR: 50, VIP_FASTPASS: 75, FAMILY: 160 };

function rideImg(r) {
  const n = (r.name || "").toLowerCase();
  if (n.includes("wheel")) return "wheel"; if (n.includes("vr")) return "vr";
  return { ROLLER_COASTER: "coaster", HORROR: "carnival", KIDS: "nightpark", WATER: "rapids", FAMILY: "wheel" }[r.category] || "carnival";
}
function menuImg(m) {
  const n = (m.name || "").toLowerCase();
  for (const k of ["burger", "pizza", "soda", "fries", "churros", "lemonade", "wrap", "shawarma"]) if (n.includes(k.replace(/s$/, ""))) return k;
  return m.itemType === "DRINK" ? "lemonade" : "burger";
}
const CAT_TONE = { ROLLER_COASTER: "bad", HORROR: "info", KIDS: "ok", WATER: "cyan", FAMILY: "warn" };

let session = null, view = "overview", theme = "dark";
try { session = JSON.parse(sessionStorage.getItem("pp-session")); } catch (e) { session = null; }
try { theme = localStorage.getItem("parkpulse-theme") === "light" ? "light" : "dark"; } catch (e) { /* private mode */ }

/* ---------- helpers ---------- */
function toast(msg, err) {
  const t = $("#toast"); t.textContent = msg; t.className = "toast" + (err ? " err" : ""); t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 3600);
}
async function api(path, opts = {}) {
  const headers = { "Content-Type": "application/json" };
  if (session) headers.Authorization = "Bearer " + session.token;
  const res = await fetch(API + path, { ...opts, headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await res.json().catch(() => null);
  if (res.status === 401 && session) { signOut(); throw new Error("Session expired, please sign in again"); }
  if (!res.ok) {
    let msg = data?.detail || data?.title || ("HTTP " + res.status);
    if (data?.errors) msg += ": " + (Array.isArray(data.errors) ? data.errors.join(", ") : Object.values(data.errors).join(", "));
    throw new Error(msg);
  }
  return data;
}
const safe = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message, true); } };
const pill = (tone, text) => `<span class="pill tone-${tone}">${esc(text)}</span>`;
function setTheme(t) { theme = t; document.documentElement.setAttribute("data-theme", t); try { localStorage.setItem("parkpulse-theme", t); } catch (e) { /* ignore */ } }
const icon = {
  sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  out: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
};
const panel = (title, sub, body, action = "") => `<section class="card panel p5"><div class="panel-h"><div><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${action}</div>${body}</section>`;
const stat = (label, value, delta, tone = "muted") => value == null ? "" : `<div class="card stat p4"><div class="row between"><span class="eyebrow">${label}</span>${delta ? pill(tone, delta) : ""}</div><div class="v tab-num">${esc(value)}</div></div>`;

function modal(html) {
  const m = $("#modal"); m.innerHTML = `<div class="card modal">${html}</div>`; m.hidden = false;
  m.onclick = e => { if (e.target === m) closeModal(); };
}
function closeModal() { $("#modal").hidden = true; }

/* ---------- login ---------- */
function renderLogin() {
  let sel = "MANAGER";
  $("#root").innerHTML = `
  <div class="login">
    <div class="login-hero">
      <img class="bgimg" src="/media/coaster.jpg" alt="">
      <div class="park-grid"></div>
      <div class="row between">
        <div class="brand"><span class="logo">P</span><div><b>Pulse</b><div class="eyebrow">Ops Console · ParkPulse</div></div></div>
        <div class="row"><a class="btn ghost sm" href="#/">Guest portal ↗</a><button class="iconbtn" id="th" aria-label="Toggle theme">${icon.sun}</button></div>
      </div>
      <div>
        <span class="badge">✦ Live Operations</span>
        <h1>One control room for every ride, till and wristband.</h1>
        <p class="muted" style="margin-top:1rem;max-width:34rem">Monitor ride status, sell passes, settle food baskets, manage RFID wristband wallets and coordinate staff shifts — all backed by the Spring Boot API.</p>
        <div class="kpis3">
          <div class="card p4"><div class="eyebrow">Roles</div><div class="stat"><div class="v">3</div></div></div>
          <div class="card p4"><div class="eyebrow">Zones</div><div class="stat"><div class="v cyan">POS</div></div></div>
          <div class="card p4"><div class="eyebrow">API</div><div class="stat"><div class="v ok">JWT</div></div></div>
        </div>
      </div>
      <p class="faint" style="font-size:.75rem">Dev profile · data lives in memory (H2) and resets when the server restarts.</p>
    </div>
    <div class="login-form"><div>
      <div><h2 style="font-size:1.5rem;font-weight:800">Sign in to your workspace</h2>
      <p class="muted" style="font-size:.9rem;margin-top:.3rem">Choose a role preset or sign in directly.</p></div>
      <div id="roles"></div>
      <form id="lf" class="card p5" style="display:grid;gap:1rem">
        <label><span class="lbl">Work email</span><input class="field" id="em" type="email" required autocomplete="username"></label>
        <label><span class="lbl">Password</span><input class="field" id="pw" type="password" required autocomplete="current-password"></label>
        <button class="btn block" id="go">Continue</button>
      </form>
    </div></div>
  </div>`;
  const paint = () => {
    $("#roles").innerHTML = Object.entries(ROLES).map(([id, r]) => `
      <button type="button" class="role ${id === sel ? "on" : ""}" data-r="${id}">
        <div class="row"><span class="avatar">${initials(r.title)}</span><div><b style="font-size:.88rem">${r.title}</b><div class="faint" style="font-size:.75rem">${r.email}</div></div></div>
        ${pill(id === sel ? "ok" : "muted", id === sel ? "Selected" : "Preset")}</button>`).join("");
    $("#go").textContent = "Continue as " + ROLES[sel].title;
    $("#roles").querySelectorAll("[data-r]").forEach(b => b.onclick = () => { sel = b.dataset.r; $("#em").value = ROLES[sel].email; $("#pw").value = DEMO_PASSWORD; paint(); });
  };
  $("#em").value = ROLES[sel].email; $("#pw").value = DEMO_PASSWORD; paint();
  $("#th").onclick = () => setTheme(theme === "dark" ? "light" : "dark");
  $("#lf").onsubmit = safe(async e => {
    e.preventDefault();
    session = await api("/auth/login", { method: "POST", body: { email: $("#em").value, password: $("#pw").value } });
    sessionStorage.setItem("pp-session", JSON.stringify(session));
    view = landing(session.role); renderShell();
  });
}
function signOut() { session = null; sessionStorage.removeItem("pp-session"); renderLogin(); }

/* ---------- shell ---------- */
function renderShell() {
  const role = session.role, me = ROLES[role] || { title: role };
  const items = NAV.flatMap(g => g.items).filter(i => i.roles.includes(role));
  if (!items.find(i => i.id === view)) view = landing(role);
  const label = items.find(i => i.id === view)?.label || "Console";
  $("#root").innerHTML = `
  <div class="shell">
    <aside class="side"><div>
      <div class="brand"><span class="logo" style="width:36px;height:36px;border-radius:.8rem">P</span><div><b style="font-size:.9rem">Pulse</b><div class="eyebrow" style="font-size:10px">Ops Console</div></div></div>
      <div class="status-card"><div class="row ok" style="font-size:.75rem;font-weight:600"><span class="dot ok"></span>Park open · until 23:00</div><p class="faint" id="ridesline" style="font-size:.75rem;margin-top:.25rem">Loading rides…</p></div>
      ${NAV.map(g => { const its = g.items.filter(i => i.roles.includes(role)); return its.length ? `<div class="navgroup"><div class="eyebrow">${g.group}</div><div class="navlist">${its.map(i => `<button class="nav ${i.id === view ? "on" : ""}" data-v="${i.id}"><span><b>${i.label}</b><small>${i.hint}</small></span></button>`).join("")}</div></div>` : ""; }).join("")}
    </div>
    <div class="me"><div><div class="row" style="min-width:0"><span class="avatar" style="width:36px;height:36px;font-size:.75rem">${initials(session.fullName)}</span><div style="min-width:0"><div style="font-size:.78rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(session.fullName)}</div><div class="faint" style="font-size:.7rem">${me.title}</div></div></div>
    <button class="iconbtn" id="so" title="Sign out" aria-label="Sign out">${icon.out}</button></div></div></aside>
    <div style="min-width:0;display:flex;flex-direction:column">
      <header class="topbar"><div class="crumb"><span class="faint" style="font-weight:600">ParkPulse</span><span class="faint">/</span><b>${label}</b></div>
        <div class="row"><a class="btn ghost sm" href="#/">Guest portal ↗</a><span class="pill tone-muted"><span class="dot ok live-dot" style="margin-right:6px"></span>Live</span><button class="iconbtn" id="th" aria-label="Toggle theme">${icon.sun}</button></div></header>
      <main id="main"></main>
    </div>
  </div>`;
  document.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { view = b.dataset.v; renderShell(); });
  $("#so").onclick = signOut;
  $("#th").onclick = () => setTheme(theme === "dark" ? "light" : "dark");
  safe(async () => { const r = await api("/rides"); const open = r.filter(x => x.operational).length; $("#ridesline").textContent = `${open} of ${r.length} rides running`; })();
  const m = $("#main"); m.innerHTML = '<p class="muted">Loading…</p>';
  safe(async () => { await ({ overview, pos, gates, wallets, staff })[view](m); })();
}

/* ---------- overview ---------- */
async function overview(m) {
  const d = await api("/dashboard");
  const total = (Number(d.ticketRevenue) || 0) + (Number(d.foodRevenue) || 0) + (Number(d.walletTopUps) || 0) || 1;
  const mix = d.role === "MANAGER" ? [["Tickets", d.ticketRevenue], ["Food court", d.foodRevenue], ["Wallet top-ups", d.walletTopUps]] : [];
  m.innerHTML = `
  <div class="page-h"><div><h1>Operations Overview</h1><p class="muted" style="font-size:.9rem">Hello, ${esc(d.fullName)} · ${pill("cyan", pretty(d.role))} ${pill(d.dutyStatus === "ON_DUTY" ? "ok" : "muted", pretty(d.dutyStatus))} <span class="faint" style="font-size:.75rem">${esc(d.assignedStation)}</span></p></div></div>
  <div class="grid g4">
    ${stat("Revenue", d.totalRevenue != null ? money(d.totalRevenue) : null, "Tickets + food", "ok")}
    ${stat("Registered guests", d.registeredCustomers)}
    ${stat("My transactions", d.myTransactionsCount)}
    ${stat("Rides open", d.operationalRides + " / " + d.totalRides, d.operationalRides < d.totalRides ? "Attention" : "All good", d.operationalRides < d.totalRides ? "warn" : "ok")}
    ${stat("Staff on duty", d.onDutyStaffCount)}
  </div>
  <div class="grid g2">
    ${mix.length ? panel("Revenue mix", "Wallet top-ups are prepaid liabilities, shown separately", mix.map(([n, v]) => `<div style="margin-bottom:1rem"><div class="row between" style="font-size:.88rem"><b>${n}</b><span class="tab-num">${money(v)}</span></div><div class="bar"><i style="width:${Math.round((Number(v) || 0) / total * 100)}%"></i></div></div>`).join("")) : ""}
    ${panel("Recent activity", "Latest audit log entries", `<ul class="feed">${d.recentLogs.map(l => `<li><div class="row between"><b>${esc(pretty(l.action))}</b><span class="faint" style="font-size:.72rem">${esc((l.createdAt || "").replace("T", " ").slice(0, 16))}</span></div><div class="muted" style="font-size:.8rem">${esc(l.details)}</div></li>`).join("") || '<li class="muted">No activity yet</li>'}</ul>`)}
  </div>`;
}

/* ---------- POS ---------- */
async function pos(m) {
  const [cust, menu] = await Promise.all([api("/customers?size=200"), api("/menu")]);
  const S = { customers: cust.content, sel: cust.content[0]?.id, tab: "ticket", pass: "REGULAR", promo: "", pay: "WRISTBAND", cart: {}, amt: 100, quote: null };
  const cur = () => S.customers.find(c => c.id === S.sel);
  const foodGross = () => menu.reduce((s, i) => s + (S.cart[i.id] || 0) * Number(i.price), 0);
  const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);

  async function reloadCustomers() { const d = await api("/customers?size=200"); S.customers = d.content; }
  async function loadQuote() {
    if (S.tab !== "ticket") return;
    try { S.quote = await api("/pos/tickets/quote?passType=" + S.pass + (S.promo ? "&promoCode=" + encodeURIComponent(S.promo) : "")); } catch (e) { S.quote = null; }
    const el = $("#summary"); if (el) el.innerHTML = summary();
  }
  function summary() {
    if (S.tab === "topup") return `<div class="sum"><div class="r"><span class="muted">Top-up amount</span><b>${money(S.amt)}</b></div><div class="r"><span class="muted">Points earned</span><b>${Math.floor(S.amt / 20)}</b></div></div>`;
    if (S.tab === "ticket") { const q = S.quote; return q ? `<div class="sum"><div class="r"><span class="muted">${PASSES[S.pass].name}</span><b>${money(q.grossAmount)}</b></div><div class="r"><span class="muted">Discount${q.promoApplied ? " · " + esc(q.promoApplied) : ""}</span><b class="ok">− ${money(q.discountAmount)}</b></div><div class="r t"><span>Total</span><span class="cyan">${money(q.netAmount)}</span></div><div class="faint" style="font-size:.75rem">Earns ${q.pointsToEarn} loyalty points</div></div>` : '<p class="muted">Loading quote…</p>'; }
    const g = foodGross();
    return `<div class="sum"><div class="r"><span class="muted">${cartCount()} item(s)</span><b>${money(g)}</b></div><div class="faint" style="font-size:.75rem">Promo codes are applied at checkout.</div><div class="r t"><span>Subtotal</span><span class="cyan">${money(g)}</span></div></div>`;
  }
  function paint() {
    const c = cur();
    const body = S.tab === "ticket" ? `
      <div class="grid g3">${Object.entries(PASSES).map(([id, p]) => `<button class="pick ${S.pass === id ? "on" : ""}" data-pass="${id}"><span class="eyebrow">${id === "VIP_FASTPASS" ? "Priority" : id === "FAMILY" ? "Bundle" : "Standard"}</span><b>${p.name}</b><span class="faint" style="font-size:.78rem">${p.detail}</span><span class="price">${money(PASS_PRICE[id])}</span></button>`).join("")}</div>`
    : S.tab === "food" ? `
      <div class="grid g3">${menu.map(i => `<div class="card media-card"><div class="ph"><img src="/media/${menuImg(i)}.jpg" alt="${esc(i.name)}" loading="lazy"><div class="tags">${pill("muted", i.itemType === "DRINK" ? "Drink" : "Food")}</div></div>
        <div class="bd"><div class="row between"><b>${esc(i.name)}</b><b class="cyan">${money(i.price)}</b></div><span class="faint" style="font-size:.78rem">${esc(i.subCategory)}</span>
        <div class="qty"><button data-q="${i.id}" data-d="-1" aria-label="Less">−</button><span>${S.cart[i.id] || 0}</span><button data-q="${i.id}" data-d="1" aria-label="More">+</button></div></div></div>`).join("")}</div>`
    : `<div class="row wrap">${[50, 100, 200, 500].map(a => `<button class="chip ${S.amt === a ? "on" : ""}" data-amt="${a}">${money(a)}</button>`).join("")}</div>
       <label style="display:block;margin-top:1rem"><span class="lbl">Custom amount ($1 – $5,000)</span><input class="field" id="amt" type="number" min="1" max="5000" step="0.01" value="${S.amt}"></label>`;
    m.innerHTML = `
    <div class="page-h"><div><h1>Ticketing &amp; POS</h1><p class="muted" style="font-size:.9rem">Sell passes and food, or top up a wristband.</p></div>
      <div class="seg">${[["ticket", "Tickets"], ["food", "Food court"], ["topup", "Wristband top-up"]].map(([id, l]) => `<button class="chip ${S.tab === id ? "on" : ""}" data-tab="${id}">${l}</button>`).join("")}</div></div>
    <div class="layout-pos"><div>${panel(S.tab === "ticket" ? "Choose a pass" : S.tab === "food" ? "Food court menu" : "Top up wristband", "", body)}</div>
    <div class="sticky-col">
      <div class="wallet"><div class="eyebrow">Guest wristband</div>
        ${S.customers.length ? `<select class="field" id="cs" style="margin-top:.6rem">${S.customers.map(x => `<option value="${x.id}" ${x.id === S.sel ? "selected" : ""}>${esc(x.fullName)}</option>`).join("")}</select>
        <div class="bal tab-num">${money(c?.wristbandBalance)}</div><div class="muted" style="font-size:.8rem">${c?.loyaltyPoints ?? 0} loyalty points</div>` : '<p class="muted" style="margin-top:.6rem">No customers yet — register one in Visitor Wallets.</p>'}</div>
      <div class="card p5"><h2 style="font-size:1rem;font-weight:800;margin-bottom:.8rem">Order summary</h2><div id="summary">${summary()}</div>
        ${S.tab !== "topup" ? `<div style="display:grid;gap:.8rem;margin-top:1rem"><label><span class="lbl">Promo code</span><input class="field" id="pc" placeholder="SUMMER20" value="${esc(S.promo)}"></label>
        <div class="seg">${[["WRISTBAND", "Wristband"], ["CASH", "Cash"]].map(([id, l]) => `<button class="chip ${S.pay === id ? "on" : ""}" data-pay="${id}">${l}</button>`).join("")}</div></div>` : ""}
        <button class="btn block" id="go" style="margin-top:1rem" ${c ? "" : "disabled"}>${S.tab === "topup" ? "Top up wristband" : "Charge"}</button></div>
    </div></div>`;
    bind();
  }
  function bind() {
    m.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { S.tab = b.dataset.tab; paint(); loadQuote(); });
    m.querySelectorAll("[data-pass]").forEach(b => b.onclick = () => { S.pass = b.dataset.pass; paint(); loadQuote(); });
    m.querySelectorAll("[data-pay]").forEach(b => b.onclick = () => { S.pay = b.dataset.pay; paint(); loadQuote(); });
    m.querySelectorAll("[data-amt]").forEach(b => b.onclick = () => { S.amt = Number(b.dataset.amt); paint(); });
    m.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const id = b.dataset.q; S.cart[id] = Math.max(0, Math.min(50, (S.cart[id] || 0) + Number(b.dataset.d))); paint(); });
    $("#cs") && ($("#cs").onchange = e => { S.sel = Number(e.target.value); paint(); });
    $("#amt") && ($("#amt").oninput = e => { S.amt = Number(e.target.value) || 0; $("#summary").innerHTML = summary(); });
    let t; $("#pc") && ($("#pc").oninput = e => { S.promo = e.target.value.trim(); clearTimeout(t); t = setTimeout(loadQuote, 350); });
    $("#go").onclick = safe(charge);
  }
  async function charge() {
    const base = { customerId: S.sel }; let tx;
    if (S.tab === "topup") tx = await api("/pos/topup", { method: "POST", body: { ...base, amount: S.amt } });
    else if (S.tab === "ticket") tx = await api("/pos/tickets", { method: "POST", body: { ...base, passType: S.pass, paymentMethod: S.pay, promoCode: S.promo || null } });
    else {
      const items = Object.entries(S.cart).filter(([, q]) => q > 0).map(([id, q]) => ({ menuItemId: Number(id), quantity: q }));
      if (!items.length) throw new Error("Your cart is empty");
      tx = await api("/pos/food-orders", { method: "POST", body: { ...base, paymentMethod: S.pay, promoCode: S.promo || null, items } });
      S.cart = {};
    }
    receipt(tx); await reloadCustomers(); paint(); loadQuote();
  }
  paint(); loadQuote();
}
function receipt(t) {
  modal(`<div class="row between"><div><div class="eyebrow">Receipt · #${t.id}</div><h2 style="font-size:1.2rem;font-weight:800;margin-top:.2rem">${pretty(t.txType)} confirmed</h2></div><span class="avatar" style="background:var(--cyan);color:var(--photo-ink)">✓</span></div>
  <div class="receipt" style="margin-top:1rem">
    <div class="r"><span class="muted">Guest</span><b>${esc(t.customerName)}</b></div>
    <div class="r"><span class="muted">Payment</span><b>${pretty(t.paymentMethod)}</b></div>
    <div class="r"><span class="muted">Gross</span><b>${money(t.grossAmount)}</b></div>
    <div class="r"><span class="muted">Discount</span><b class="ok">− ${money(t.discountAmount)}</b></div>
    <div class="r"><span>Net</span><b class="cyan">${money(t.netAmount)}</b></div>
    <div class="r"><span class="muted">Points earned</span><b>+${t.pointsEarned}</b></div>
    <div class="r"><span class="muted">Wristband balance</span><b>${money(t.updatedBalance)}</b></div></div>
  <button class="btn block" style="margin-top:1rem" id="mc">Done</button>`);
  $("#mc").onclick = closeModal;
}

/* ---------- ride gates ---------- */
async function gates(m) {
  const canCreate = session.role === "MANAGER";
  const canToggle = ["MANAGER", "RIDE_OPERATOR"].includes(session.role);
  let q = "";
  m.innerHTML = `
  <div class="page-h"><div><h1>Ride Gates</h1><p class="muted" style="font-size:.9rem">Boarding rules, safety limits and maintenance status.</p></div>
    <div class="row wrap"><input class="field" id="q" placeholder="Search rides" style="width:200px">${canCreate ? '<button class="btn" id="add">+ Add ride</button>' : ""}</div></div>
  <div id="list" class="grid g3"></div>`;
  const load = safe(async () => {
    const list = await api("/rides" + (q ? "?q=" + encodeURIComponent(q) : ""));
    $("#list").innerHTML = list.map(r => `<article class="card media-card"><div class="ph"><img src="/media/${rideImg(r)}.jpg" alt="${esc(r.name)}" loading="lazy">
      <div class="tags">${pill(CAT_TONE[r.category] || "muted", pretty(r.category))}${pill(r.operational ? "ok" : "bad", r.operational ? "Open" : "Maintenance")}</div></div>
      <div class="bd"><b style="font-size:1.05rem">${esc(r.name)}</b><span class="muted" style="font-size:.82rem">${esc(r.specificDetails)}</span>
      <div class="facts"><span class="fact">Min age ${r.minAge}</span><span class="fact">Min height ${Number(r.minHeightM).toFixed(2)} m</span><span class="fact">Capacity ${r.capacity}</span></div>
      ${canToggle ? `<button class="btn ${r.operational ? "ghost" : ""} sm" data-id="${r.id}">${r.operational ? "Send to maintenance" : "Return to service"}</button>` : ""}</div></article>`).join("") || '<div class="card empty">No rides found</div>';
    $("#list").querySelectorAll("[data-id]").forEach(b => b.onclick = safe(async () => { await api(`/rides/${b.dataset.id}/maintenance`, { method: "PATCH" }); toast("Ride status updated"); load(); }));
  });
  let t; $("#q").oninput = e => { q = e.target.value.trim(); clearTimeout(t); t = setTimeout(load, 250); };
  $("#add") && ($("#add").onclick = () => {
    modal(`<h2 style="font-size:1.2rem;font-weight:800;margin-bottom:1rem">Add ride</h2><form id="rf" style="display:grid;gap:.8rem">
      <label><span class="lbl">Name</span><input class="field" name="name" required minlength="2"></label>
      <label><span class="lbl">Category</span><select class="field" name="category">${["ROLLER_COASTER", "HORROR", "KIDS", "WATER", "FAMILY"].map(c => `<option value="${c}">${pretty(c)}</option>`).join("")}</select></label>
      <div class="row"><label class="grow"><span class="lbl">Capacity</span><input class="field" name="capacity" type="number" min="1" max="200" value="20" required></label>
      <label class="grow"><span class="lbl">Min age</span><input class="field" name="minAge" type="number" min="0" max="21" value="8" required></label></div>
      <label><span class="lbl">Min height (m)</span><input class="field" name="minHeightM" type="number" step="0.01" min="0" max="2.5" value="1.10" required></label>
      <label><span class="lbl">Details</span><input class="field" name="specificDetails"></label>
      <div class="row"><button type="button" class="btn ghost grow" id="cx">Cancel</button><button class="btn grow">Add ride</button></div></form>`);
    $("#cx").onclick = closeModal;
    $("#rf").onsubmit = safe(async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      ["capacity", "minAge", "minHeightM"].forEach(k => f[k] = Number(f[k]));
      await api("/rides", { method: "POST", body: f }); closeModal(); toast("Ride added"); load();
    });
  });
  load();
}

/* ---------- wallets ---------- */
async function wallets(m) {
  let q = "";
  m.innerHTML = `
  <div class="page-h"><div><h1>Visitor Wallets</h1><p class="muted" style="font-size:.9rem">RFID wristband balances and loyalty points.</p></div>
    <div class="row wrap"><input class="field" id="q" placeholder="Search name, email, phone" style="width:240px"><button class="btn" id="add">+ Register guest</button></div></div>
  <div class="card p5"><div class="scroll"><table><thead><tr><th>Guest</th><th>Contact</th><th>Balance</th><th>Points</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const load = safe(async () => {
    const d = await api("/customers?size=50" + (q ? "&q=" + encodeURIComponent(q) : ""));
    $("#tb").innerHTML = d.content.map(c => `<tr><td><div class="row"><span class="avatar">${initials(c.fullName)}</span><div><b>${esc(c.fullName)}</b><div class="faint" style="font-size:.72rem">V-${c.id}</div></div></div></td>
      <td><div>${esc(c.email)}</div><div class="faint" style="font-size:.78rem">${esc(c.phone)}</div></td><td><b class="cyan tab-num">${money(c.wristbandBalance)}</b></td><td>${pill("info", c.loyaltyPoints + " pts")}</td></tr>`).join("") || '<tr><td colspan="4" class="empty">No guests found</td></tr>';
  });
  let t; $("#q").oninput = e => { q = e.target.value.trim(); clearTimeout(t); t = setTimeout(load, 250); };
  $("#add").onclick = () => {
    modal(`<h2 style="font-size:1.2rem;font-weight:800;margin-bottom:1rem">Register guest</h2><form id="cf" style="display:grid;gap:.8rem">
      <label><span class="lbl">Full name</span><input class="field" name="fullName" required minlength="2"></label>
      <label><span class="lbl">Email</span><input class="field" name="email" type="email" required></label>
      <label><span class="lbl">Phone (8–15 digits)</span><input class="field" name="phone" required pattern="\\d{8,15}"></label>
      <label><span class="lbl">Initial deposit ($)</span><input class="field" name="initialDeposit" type="number" min="0" max="10000" step="0.01" value="0" required></label>
      <div class="row"><button type="button" class="btn ghost grow" id="cx">Cancel</button><button class="btn grow">Register</button></div></form>`);
    $("#cx").onclick = closeModal;
    $("#cf").onsubmit = safe(async e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); f.initialDeposit = Number(f.initialDeposit);
      await api("/customers", { method: "POST", body: f }); closeModal(); toast("Guest registered"); load();
    });
  };
  load();
}

/* ---------- staff ---------- */
async function staff(m) {
  const list = await api("/staff");
  const menu = await api("/menu");
  m.innerHTML = `
  <div class="page-h"><div><h1>Staff &amp; Catalog</h1><p class="muted" style="font-size:.9rem">Shift status and station assignments.</p></div></div>
  <div class="card p5"><div class="scroll"><table><thead><tr><th>Team member</th><th>Role</th><th>Station</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map(s => `<tr><td><div class="row"><span class="avatar">${initials(s.fullName)}</span><div><b>${esc(s.fullName)}</b><div class="faint" style="font-size:.72rem">${esc(s.email)}</div></div></div></td>
    <td>${pill("cyan", pretty(s.role))}</td><td><input class="field" data-st="${s.id}" value="${esc(s.assignedStation)}" style="min-width:170px"></td>
    <td>${pill(s.dutyStatus === "ON_DUTY" ? "ok" : "muted", pretty(s.dutyStatus))}</td><td><button class="btn ghost sm" data-sh="${s.id}">Toggle shift</button></td></tr>`).join("")}
  </tbody></table></div><p class="faint" style="font-size:.75rem;margin-top:.8rem">Edit a station and press Enter to save.</p></div>
  ${panel("Menu catalog", "Items available at the food court", `<div class="grid g4">${menu.map(i => `<div class="row"><img src="/media/${menuImg(i)}.jpg" alt="" style="width:52px;height:52px;border-radius:.8rem;object-fit:cover"><div><b style="font-size:.88rem">${esc(i.name)}</b><div class="cyan" style="font-size:.8rem;font-weight:700">${money(i.price)}</div></div></div>`).join("")}</div>`)}`;
  m.querySelectorAll("[data-sh]").forEach(b => b.onclick = safe(async () => { await api(`/staff/${b.dataset.sh}/shift`, { method: "PATCH" }); toast("Shift updated"); renderShell(); }));
  m.querySelectorAll("[data-st]").forEach(i => i.addEventListener("keydown", safe(async e => {
    if (e.key !== "Enter") return;
    await api(`/staff/${i.dataset.st}/station`, { method: "PATCH", body: { assignedStation: i.value } }); toast("Station updated");
  })));
}

/* boot + routing live in guest.js (loaded last) */
