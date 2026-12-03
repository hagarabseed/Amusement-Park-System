"use strict";
/* ParkPulse Guest Portal + router. Loaded after app.js (shares its helpers).
   Live data (rides, menu, price quotes) comes from /api/v1/public/*.
   Guest bookings, food orders and feedback are demo data kept in this browser only. */

const SHOWS = [
  { time: "17:30", name: "Sunset Pier Drumline", place: "Sunset Pier Stage", mins: 25, kind: "SHOW" },
  { time: "18:45", name: "Neon Pulse Parade", place: "Main Boulevard", mins: 30, kind: "PARADE" },
  { time: "19:30", name: "Sky Serpent Light Sync", place: "Thrill Ridge", mins: 15, kind: "SHOW" },
  { time: "20:15", name: "Meet the Pulse Crew", place: "Heritage Square", mins: 20, kind: "MEET & GREET" },
  { time: "21:30", name: "Laser & Fireworks Finale", place: "Lagoon Bay", mins: 18, kind: "FIREWORKS" },
];
const FAQS = [
  { q: "Do I need a wristband if I booked online?", a: "Yes. Your e-pass is scanned at the gate and swapped for a wristband. The band is your ticket, wallet and ride key for the night. Re-entry works with the same band or the e-pass code." },
  { q: "Can I move my booking to another date?", a: "Free date changes are allowed up to 24 hours before your visit. Inside 24 hours the pass stays locked to the original night." },
  { q: "How does the food pre-order work?", a: "Pick items, choose a collection slot and pay at pickup or with your wristband. Food is held under your order code for 15 minutes past the slot." },
];
const GROUPS = { All: null, Thrill: ["ROLLER_COASTER", "HORROR"], Family: ["FAMILY", "KIDS"], Water: ["WATER"] };
const GLINKS = [["#/", "Home"], ["#/attractions", "Attractions"], ["#/tickets", "Tickets"], ["#/food", "Food"], ["#/pass", "My Pass"]];

/* ---- local (browser-only) demo storage ---- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("pp-g-" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("pp-g-" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
async function papi(path) {
  const res = await fetch(API + "/public" + path);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.detail || data?.title || "HTTP " + res.status);
  return data;
}
const code = (p, n) => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; return p + "-" + Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join(""); };
const guestFieldsOk = (name, email, mobile) => name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && mobile.replace(/\D/g, "").length >= 8;
const fmtDate = iso => { try { return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }); } catch (e) { return iso; } };
const rideGroup = r => Object.entries(GROUPS).find(([, v]) => v && v.includes(r.category))?.[0] || "Family";

/* ---- frame ---- */
let menuOpen = false;
function frame(path, body) {
  const links = GLINKS.map(([h, l]) => `<a href="${h}" class="${h === "#" + path || (h === "#/" && path === "/") ? "on" : ""}">${l}</a>`).join("");
  $("#root").innerHTML = `
  <div>
    <header class="g-head"><div class="in">
      <a class="g-logo" href="#/"><span class="m"><img src="/media/wheel.jpg" alt=""></span>Pulse</a>
      <nav class="g-nav">${links}</nav>
      <div class="g-right"><span class="pill tone-muted" style="border:1px solid var(--line)"><span class="dot ok live-dot" style="margin-right:6px"></span>Park open · until 23:00</span>
        <button class="iconbtn" id="gth" aria-label="Toggle theme" style="width:44px;height:44px;border-radius:50%">${icon.sun}</button>
        <a class="btn ghost" href="#/staff">Staff sign-in</a><a class="btn" href="#/tickets">Book tickets →</a></div>
      <button class="iconbtn g-burger" id="gmb" aria-label="Menu" style="width:44px;height:44px;border-radius:50%">${menuOpen ? "✕" : "☰"}</button>
    </div>
    ${menuOpen ? `<div class="g-mob">${links}<a href="#/staff">Staff sign-in</a><a class="btn" href="#/tickets">Book tickets</a></div>` : ""}</header>
    <main id="gmain" style="display:block;padding:0"></main>
    <footer class="g-foot"><div class="g-wrap"><div class="cols">
      <div><div class="g-logo"><span class="m"><img src="/media/wheel.jpg" alt=""></span><div>Pulse<div class="eyebrow" style="font-weight:600">Keep your park beating.</div></div></div>
        <p class="muted" style="margin-top:1rem;max-width:24rem;font-size:.9rem">Sunset Park runs on ParkPulse — ticketing, wristbands, ride gates and guest orders beating as one system.</p>
        <p class="muted" style="margin-top:1rem;font-size:.9rem">New Cairo, Egypt · +20 2 2345 8890</p></div>
      <div><b>Plan your visit</b><ul><li><a href="#/tickets">Ticket packages</a></li><li><a href="#/attractions">Rides &amp; live status</a></li><li><a href="#/food">Food pre-order</a></li><li><a href="#/pass">My pass</a></li></ul></div>
      <div><b>Opening hours</b><div class="hours"><span>Sunday – Thursday</span><b>10:00 – 23:00</b></div><div class="hours"><span>Friday – Saturday</span><b>10:00 – 01:00</b></div><div class="hours"><span>Public holidays</span><b>09:00 – 01:00</b></div></div>
    </div>
    <div class="row between wrap faint" style="padding:1rem 0;font-size:.75rem"><span>© 2026 ParkPulse · Sunset Park. Sample guest experience.</span><a href="#/staff" class="cyan">Staff console</a></div></div></footer>
  </div>`;
  $("#gth").onclick = () => setTheme(theme === "dark" ? "light" : "dark");
  $("#gmb").onclick = () => { menuOpen = !menuOpen; route(); };
  document.querySelectorAll(".g-mob a").forEach(a => a.addEventListener("click", () => { menuOpen = false; }));
  return $("#gmain");
}
const gHero = (crumb, title, sub, img = "nightpark") => `<section class="page-hero"><img src="/media/${img}.jpg" alt=""><div class="g-wrap in"><p class="crumbs"><a href="#/">Home</a> / ${crumb}</p><h1>${title}</h1>${sub ? `<p class="muted" style="margin-top:1rem;max-width:40rem">${sub}</p>` : ""}</div></section>`;
const statusPill = r => r.operational ? pill("cyan", "Open") : pill("bad", "Maintenance");
const rideCard = r => `<article class="rcard"><div class="ph"><img src="/media/${rideImg(r)}.jpg" alt="${esc(r.name)}" loading="lazy"><span class="pl">${statusPill(r)}</span><span class="pr">${pretty(r.category)}</span></div>
  <div class="bd"><h3 style="font-size:1.15rem;font-weight:800">${esc(r.name)}</h3><p class="muted" style="font-size:.85rem;margin-top:.4rem">${esc(r.specificDetails)}</p>
  <div class="facts" style="margin-top:.9rem"><span class="fact">Age ${r.minAge}+</span><span class="fact">${r.minHeightM > 0 ? Number(r.minHeightM).toFixed(2) + " m min" : "No height limit"}</span><span class="fact">Cap. ${r.capacity}</span></div></div></article>`;

/* ---- home ---- */
async function gHome(m) {
  const rides = await papi("/rides").catch(() => []);
  const open = rides.filter(r => r.operational).length;
  const feedback = { stars: 5 };
  let faq = null;
  const paint = () => { m.innerHTML = `
  <section class="hero"><div class="park-grid"></div><img class="bg" src="/media/coaster.jpg" alt="">
    <div class="g-wrap hero-in"><div>
      <span class="badge" style="background:transparent">● SUNSET PARK · NEW CAIRO</span>
      <h1>Your night at the park, <span class="cyan">one pulse from start.</span></h1>
      <p class="muted" style="margin-top:1.2rem;max-width:36rem;font-size:1.05rem">Buy your pass, pre-order food and check live ride status before you reach the gate. Show times and your e-pass live in one place — no printing, no queueing twice.</p>
      <div class="row wrap" style="margin-top:2rem"><a class="btn" href="#/tickets">🎟 Book your pass</a><a class="btn ghost" href="#/attractions">⚡ See live rides</a></div>
      <dl class="dl"><div><dt>Attractions</dt><dd class="tab-num">${rides.length || "—"}</dd></div><div><dt>Rides open</dt><dd class="tab-num">${open}/${rides.length}</dd></div><div><dt>Ride uptime</dt><dd class="tab-num">${rides.length ? Math.round(open / rides.length * 100) : 0}%</dd></div><div><dt>Fireworks finale</dt><dd>21:30</dd></div></dl>
    </div>
    <aside class="card card-glow p5"><div class="row between" style="margin-bottom:.8rem"><span class="eyebrow-c row" style="gap:.5rem"><span class="dot live-dot"></span>LIVE PARK PULSE</span><span class="muted tab-num" id="clk">--:--</span></div>
      <div style="display:grid;gap:.5rem">${rides.slice(0, 3).map(r => `<div class="live-row"><span class="ic">⚡</span><div class="grow"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</b><span class="muted" style="font-size:.75rem">${pretty(r.category)} · Age ${r.minAge}+</span></div>${statusPill(r)}</div>`).join("") || '<p class="muted">No rides yet.</p>'}
      <div class="live-row" style="border-color:var(--line-strong);background:var(--surface-2)"><span class="ic" style="background:var(--cyan);color:var(--on-cyan)">✦</span><div class="grow"><b>Laser &amp; fireworks finale</b><div class="muted" style="font-size:.75rem">Lagoon Bay · 21:30</div></div></div></div>
      <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:.8rem"><div class="card p4" style="text-align:center;background:var(--surface-2)"><div class="stat"><div class="v tab-num" style="margin:0">${open}/${rides.length}</div></div><div class="eyebrow">RIDES OPEN</div></div>
      <div class="card p4" style="text-align:center;background:var(--surface-2)"><div class="stat"><div class="v tab-num" style="margin:0">$50</div></div><div class="eyebrow">PASSES FROM</div></div></div></aside>
    </div></section>
  <section class="g-wrap g-sec"><div class="row between wrap" style="align-items:flex-end;margin-bottom:1.5rem"><div><p class="eyebrow-c">ATTRACTIONS</p><h2 class="h2">Rides with a heartbeat</h2><p class="muted" style="margin-top:.5rem;max-width:40rem">Signature experiences across the park. Status updates as the operations team flags rides.</p></div><a class="cyan" href="#/attractions" style="font-weight:600;text-decoration:none">All attractions →</a></div>
    <div class="g4c">${rides.slice(0, 4).map(rideCard).join("")}</div></section>
  <section id="shows" class="g-wrap g-sec split a"><div style="display:grid;gap:.75rem">${SHOWS.map(s => `<article class="show"><time class="tab-num">${s.time}</time><span class="dot live-dot"></span><div class="grow"><b>${s.name}</b><div class="muted" style="font-size:.85rem">${s.place} · ${s.mins} min</div></div>${pill("muted", s.kind)}</article>`).join("")}</div>
    <aside class="card p5" style="height:fit-content"><div class="row between" style="border-bottom:1px solid var(--line);padding-bottom:1rem"><b>Friday – Saturday</b><b class="tab-num">10:00 – 01:00</b></div><div class="row between" style="border-bottom:1px solid var(--line);padding:1rem 0"><b>Public holidays</b><b class="tab-num">09:00 – 01:00</b></div>
    <ul class="muted" style="font-size:.88rem;display:grid;gap:.7rem;padding-left:1.1rem;margin:1rem 0"><li>Last ride admission is 45 minutes before closing.</li><li>Re-entry is allowed all day with a valid e-pass.</li><li>Wristbands are required for ride access in every zone.</li></ul><a class="btn block" href="#/tickets">Get your e-pass</a></aside></section>
  <section class="g-wrap g-sec split b"><div><p class="eyebrow-c">GETTING HERE</p><h2 class="h2">Sunset Park, New Cairo</h2>
    <div style="margin-top:1.2rem;overflow:hidden;border-radius:1.5rem;border:1px solid var(--line)"><iframe title="Map of Sunset Park" style="height:288px;width:100%;border:0;background:var(--surface-2)" src="https://www.openstreetmap.org/export/embed.html?bbox=31.42%2C29.97%2C31.56%2C30.06&layer=mapnik&marker=30.007%2C31.491"></iframe></div>
    <div class="grid g2" style="margin-top:1rem"><div class="card p4"><div class="eyebrow">ADDRESS</div><p style="margin-top:.5rem;font-size:.9rem">Sunset Park Boulevard, Fifth Settlement, New Cairo 11835</p></div><div class="card p4"><div class="eyebrow">GUEST SERVICES</div><p style="margin-top:.5rem;font-size:.9rem">+20 2 2345 8890</p><p class="muted" style="font-size:.85rem">Lost property desk · beside Gate 1</p></div></div></div>
    <div><h2 style="font-size:1.8rem;font-weight:800">Tell us how tonight felt</h2><p class="muted" style="margin-top:.5rem;font-size:.9rem">Every note goes straight to the duty manager.</p>
    <form class="card p4" id="fb" style="margin-top:1rem;display:grid;gap:.8rem"><b style="font-size:.9rem">Your feedback</b><label><span class="lbl">Name</span><input class="field" name="name" placeholder="Your name"></label>
    <div class="stars" id="stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-s="${n}" class="${n <= feedback.stars ? "on" : ""}">★</button>`).join("")}</div>
    <textarea class="field" name="body" maxlength="500" placeholder="What worked, what did not, and what would make your next visit better?"></textarea><button class="btn" style="justify-self:end">Send feedback →</button></form>
    <div style="margin-top:1rem">${FAQS.map((f, i) => `<div class="faq"><button data-f="${i}">${f.q}<span class="cyan">${faq === i ? "–" : "+"}</span></button>${faq === i ? `<p>${f.a}</p>` : ""}</div>`).join("")}</div></div></section>`;
    const tick = () => { const c = $("#clk"); if (c) c.textContent = new Date().toTimeString().slice(0, 5); }; tick();
    m.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { feedback.stars = Number(b.dataset.s); m.querySelectorAll("[data-s]").forEach(x => x.classList.toggle("on", Number(x.dataset.s) <= feedback.stars)); });
    m.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const i = Number(b.dataset.f); faq = faq === i ? null : i; const y = scrollY; paint(); scrollTo(0, y); });
    $("#fb").onsubmit = e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      if ((f.body || "").trim().length < 8) return toast("Add a few words so the duty manager can act on it.", true);
      store.set("feedback", [{ name: f.name, stars: feedback.stars, body: f.body.trim(), at: new Date().toISOString() }, ...store.get("feedback", [])]);
      e.target.reset(); toast("Thank you — your note was saved on this device."); };
  };
  paint();
}

/* ---- attractions ---- */
async function gAttractions(m) {
  const rides = await papi("/rides"); let filter = "All";
  const paint = () => {
    const vis = rides.filter(r => !GROUPS[filter] || GROUPS[filter].includes(r.category));
    const ranked = [...rides].sort((a, b) => (b.operational - a.operational));
    m.innerHTML = gHero("Attractions", 'Every ride, every status, <span class="cyan">live.</span>', "Status refreshes as the operations team flags rides for maintenance. Filter below to build a route through the park.") + `
    <div class="g-wrap" style="margin-top:-1rem;padding-bottom:1rem"><div class="row wrap" style="margin-top:1.5rem">${Object.keys(GROUPS).map(k => `<button class="chip ${k === filter ? "on" : ""}" data-fl="${k}">${k}</button>`).join("")}<span class="muted row" style="margin-left:auto;gap:.5rem;font-size:.85rem"><span class="dot ok live-dot"></span>Updated ${new Date().toTimeString().slice(0, 5)}</span></div></div>
    <section class="g-wrap split c" style="padding-bottom:2rem"><div><div class="row between" style="margin-bottom:1rem"><h2 style="font-size:1.5rem;font-weight:800">All attractions</h2><span class="muted" style="font-size:.85rem">${vis.length} experiences</span></div><div class="grid g2">${vis.map(rideCard).join("") || '<div class="card empty">No rides in this group</div>'}</div></div>
    <aside class="card p4" style="height:fit-content"><div class="row between" style="margin-bottom:.8rem"><b>Live ride board</b><span class="ok row" style="gap:.3rem;font-size:.72rem;font-weight:700"><span class="dot ok live-dot"></span>LIVE</span></div>
    <ul class="feed">${ranked.map(r => `<li class="row between"><div><b>${esc(r.name)}</b><div class="eyebrow">${pretty(r.category)}</div></div><b class="${r.operational ? "cyan" : "muted"}" style="font-size:.85rem">${r.operational ? "Open" : "Maint."}</b></li>`).join("")}</ul></aside></section>`;
    m.querySelectorAll("[data-fl]").forEach(b => b.onclick = () => { filter = b.dataset.fl; paint(); });
  };
  paint();
}

/* ---- tickets ---- */
async function gTickets(m) {
  const S = { step: 1, pass: "REGULAR", qty: 2, date: new Date().toISOString().slice(0, 10), promo: "", name: "", mobile: "", email: "", pay: "CARD", tried: false, booked: null, q: null, code: code("PP", 8).replace(/^(PP-.{4})(.{4})$/, "$1-$2") };
  const loadQ = async () => { try { S.q = await papi("/tickets/quote?passType=" + S.pass + (S.promo ? "&promoCode=" + encodeURIComponent(S.promo) : "")); S.qErr = null; } catch (e) { S.q = null; S.qErr = e.message; } const el = $("#gsum"); if (el) el.innerHTML = sumHtml(); };
  const total = () => (S.q ? Number(S.q.netAmount) : PASS_PRICE[S.pass]) * S.qty;
  function sumHtml() {
    const g = PASS_PRICE[S.pass] * S.qty, net = total();
    return `<div class="sum"><div class="r"><span class="muted">${PASSES[S.pass].name} × ${S.qty}</span><b>${money(g)}</b></div>${S.q && Number(S.q.discountAmount) > 0 ? `<div class="r"><span class="muted">Promo ${esc(S.q.promoApplied)}</span><b class="ok">− ${money(g - net)}</b></div>` : ""}${S.qErr ? `<div class="rose" style="font-size:.8rem">${esc(S.qErr)}</div>` : ""}<div class="r t"><span>Total</span><span class="cyan">${money(net)}</span></div></div>`;
  }
  const paint = () => {
    const steps = ["Choose pass", "Your details", "E-pass"].map((l, i) => `<li class="${S.step === i + 1 ? "on" : ""} ${S.step > i + 1 ? "done" : ""}"><b>${S.step > i + 1 ? "✓" : i + 1}</b>${l}</li>`).join("");
    let body;
    if (S.step === 1) body = `<h1 style="font-size:1.9rem;font-weight:800;margin-bottom:1rem">1 · Choose a pass</h1><div style="display:grid;gap:.75rem">${Object.entries(PASSES).map(([id, p]) => `<button class="opt ${S.pass === id ? "on" : ""}" data-p="${id}"><div class="row between"><div><b>${p.name}</b><div class="muted" style="font-size:.85rem">${p.detail}</div></div><b class="cyan" style="font-size:1.1rem">${money(PASS_PRICE[id])}</b></div></button>`).join("")}</div>
      <div class="grid g2" style="margin-top:1rem"><div><span class="lbl">Guests</span><div class="qty"><button id="qm">−</button><span style="font-size:1.1rem">${S.qty}</span><button id="qp">+</button></div></div><label><span class="lbl">Visit date</span><input class="field" id="dt" type="date" value="${S.date}"></label></div>
      <label style="display:block;margin-top:1rem"><span class="lbl">Promo code</span><input class="field" id="pc" placeholder="SUMMER20" value="${esc(S.promo)}"></label><button class="btn" id="n1" style="margin-top:1.2rem">Continue →</button>`;
    else if (S.step === 2) body = `<div class="row between" style="margin-bottom:1rem"><h1 style="font-size:1.9rem;font-weight:800">2 · Who is visiting?</h1><button class="cyan" id="bk" style="background:none;border:0;font-weight:600">✎ Edit pass</button></div>
      <div class="grid g2"><label><span class="lbl">Full name</span><input class="field" id="nm" placeholder="Salma Ibrahim" value="${esc(S.name)}"></label><label><span class="lbl">Mobile</span><input class="field" id="mb" placeholder="+20 10 0000 0000" value="${esc(S.mobile)}"></label></div>
      <label style="display:block;margin-top:.8rem"><span class="lbl">Email for the e-pass</span><input class="field" id="em2" type="email" placeholder="you@example.com" value="${esc(S.email)}"></label>
      <p class="eyebrow" style="margin-top:1.4rem">PAYMENT</p><div class="grid g2" style="margin-top:.6rem">${[["CARD", "💳 Card", "Visa · Mastercard"], ["GATE", "🎟 Pay at gate", "Held for 30 min"]].map(([id, t, d]) => `<button class="opt ${S.pay === id ? "on" : ""}" data-pay="${id}"><b>${t}</b><div class="muted" style="font-size:.85rem">${d}</div></button>`).join("")}</div>
      ${S.tried && !guestFieldsOk(S.name, S.email, S.mobile) ? '<p class="err-box">Please add your name, email and mobile number so we can send the pass.</p>' : ""}
      <div class="row wrap" style="margin-top:1rem"><button class="btn" id="cf">Confirm booking · ${money(total())} 🔒</button><button class="btn ghost" id="bk2">Back</button></div><p class="faint" style="font-size:.75rem;margin-top:.8rem">Demo checkout — no card is charged. Your e-pass is stored in this browser.</p>`;
    else { const b = S.booked; body = `<div class="card card-glow p5"><p class="eyebrow-c">✓ BOOKING CONFIRMED</p><h1 style="font-size:1.9rem;font-weight:800;margin-top:.7rem">${PASSES[b.pass].name} × ${b.qty} guest${b.qty === 1 ? "" : "s"}</h1><p class="muted" style="margin-top:.5rem;font-size:.9rem">${fmtDate(b.date)} · show the code below at any gate to collect your wristbands.</p>
      <div class="epass"><div><div class="eyebrow">E-PASS CODE</div><div class="code">${b.code}</div><div class="pass-bars">${[...b.code].map(c => `<i style="flex:${1 + (c.charCodeAt(0) % 3)}"></i><i style="background:transparent"></i>`).join("")}</div></div>
      <dl class="dl" style="margin:0;grid-template-columns:repeat(2,1fr);border:0;padding:0"><div><dt>Guest</dt><dd style="font-size:1rem">${esc(b.name)}</dd></div><div><dt>Date</dt><dd style="font-size:1rem">${fmtDate(b.date)}</dd></div><div><dt>Guests</dt><dd style="font-size:1rem">${b.qty}</dd></div><div><dt>Total</dt><dd style="font-size:1rem">${money(b.total)}</dd></div></dl></div>
      <div class="row wrap" style="margin-top:1rem"><a class="btn" href="#/pass">🎟 Open in My Pass</a><a class="btn ghost" href="#/food">Pre-order food</a><button class="chip" id="again">Book another</button></div></div>`; }
    m.innerHTML = `<section class="g-wrap g-sec split b"><div><ol class="steps">${steps}</ol>${body}</div><aside class="card p5" style="height:fit-content"><b>Order summary</b><div style="margin:.8rem 0" id="gsum">${sumHtml()}</div><p class="faint" style="font-size:.75rem">${S.booked ? "Code " + S.booked.code : "Code reserved " + S.code}</p></aside></section>`;
    bind();
  };
  function bind() {
    m.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.pass = b.dataset.p; paint(); loadQ(); });
    m.querySelectorAll("[data-pay]").forEach(b => b.onclick = () => { S.pay = b.dataset.pay; paint(); });
    $("#qm") && ($("#qm").onclick = () => { S.qty = Math.max(1, S.qty - 1); paint(); });
    $("#qp") && ($("#qp").onclick = () => { S.qty = Math.min(8, S.qty + 1); paint(); });
    $("#dt") && ($("#dt").onchange = e => { S.date = e.target.value; });
    let t; $("#pc") && ($("#pc").oninput = e => { S.promo = e.target.value.trim(); clearTimeout(t); t = setTimeout(loadQ, 350); });
    $("#n1") && ($("#n1").onclick = () => { S.step = 2; paint(); });
    $("#bk") && ($("#bk").onclick = () => { S.step = 1; paint(); }); $("#bk2") && ($("#bk2").onclick = () => { S.step = 1; paint(); });
    $("#nm") && ($("#nm").oninput = e => { S.name = e.target.value; }); $("#mb") && ($("#mb").oninput = e => { S.mobile = e.target.value; }); $("#em2") && ($("#em2").oninput = e => { S.email = e.target.value; });
    $("#cf") && ($("#cf").onclick = () => {
      S.tried = true; if (!guestFieldsOk(S.name, S.email, S.mobile)) return paint();
      S.booked = { code: S.code, pass: S.pass, qty: S.qty, date: S.date, name: S.name.trim(), email: S.email.trim().toLowerCase(), mobile: S.mobile.trim(), total: total(), pay: S.pay, status: S.pay === "CARD" ? "confirmed" : "held", at: new Date().toISOString() };
      store.set("passes", [S.booked, ...store.get("passes", [])]); store.set("email", S.booked.email); S.step = 3; toast("E-pass ready on this device."); paint();
    });
    $("#again") && ($("#again").onclick = () => { S.booked = null; S.step = 1; S.tried = false; S.code = code("PP", 8).replace(/^(PP-.{4})(.{4})$/, "$1-$2"); paint(); });
  }
  paint(); loadQ();
}

/* ---- food ---- */
async function gFood(m) {
  const menu = await papi("/menu"); const S = { cat: "All", cart: {}, slot: null, pay: "PICKUP", placed: null };
  const slots = (() => { const n = new Date(), a = []; n.setSeconds(0, 0); n.setMinutes(n.getMinutes() + (30 - (n.getMinutes() % 30 || 30))); for (let i = 0; i < 4; i++) { a.push(new Date(n.getTime() + i * 30 * 60000).toTimeString().slice(0, 5)); } return a; })();
  S.slot = slots[1] || slots[0];
  const lines = () => menu.filter(i => S.cart[i.id] > 0).map(i => ({ ...i, qty: S.cart[i.id] }));
  const total = () => lines().reduce((s, l) => s + l.qty * Number(l.price), 0);
  const paint = () => {
    const vis = menu.filter(i => S.cat === "All" || (S.cat === "Drinks" ? i.itemType === "DRINK" : i.itemType === "FOOD"));
    const ls = lines();
    m.innerHTML = gHero("Food", 'Skip the queue. <span class="cyan">Pre-order your meal.</span>', "Pick items, choose a collection slot and pay at pickup or with your wristband. Food is held under your order code for 15 minutes past the slot.", "burger") + `
    <section class="g-wrap g-sec split c"><div><div class="row wrap" style="margin-bottom:1rem">${["All", "Food", "Drinks"].map(c => `<button class="chip ${S.cat === c ? "on" : ""}" data-c="${c}">${c}</button>`).join("")}<span class="muted" style="margin-left:auto;font-size:.85rem">Kitchens open until 22:30</span></div>
      <div class="grid g2">${vis.map(i => `<article class="rcard"><div class="ph" style="height:150px"><img src="/media/${menuImg(i)}.jpg" alt="${esc(i.name)}" loading="lazy"><span class="pr">${i.itemType === "DRINK" ? "Drink" : "Food"}</span></div><div class="bd"><div class="row between"><b>${esc(i.name)}</b><b class="cyan">${money(i.price)}</b></div><div class="muted" style="font-size:.82rem">${esc(i.subCategory)}</div><div class="qty" style="margin-top:.7rem"><button data-q="${i.id}" data-d="-1">−</button><span>${S.cart[i.id] || 0}</span><button data-q="${i.id}" data-d="1">+</button></div></div></article>`).join("") || '<div class="card empty">Nothing here yet</div>'}</div></div>
    <aside class="card p5" style="height:fit-content"><b style="font-size:1.1rem">Your order</b>
      ${S.placed ? `<div class="err-box" style="color:var(--ok);background:color-mix(in oklab,var(--ok) 14%,transparent)">Order <b>${S.placed.id}</b> placed for ${S.placed.slot}. Find it in <a href="#/pass" class="cyan">My Pass</a>.</div>` : ""}
      ${ls.length ? ls.map(l => `<div class="tray-line"><span>${l.qty} × ${esc(l.name)}</span><b>${money(l.qty * Number(l.price))}</b></div>`).join("") : '<p class="muted" style="margin:.8rem 0;font-size:.9rem">The tray is empty. Add a meal to hold a slot.</p>'}
      <p class="eyebrow" style="margin-top:1rem">PICKUP SLOT</p><div class="row wrap" style="margin-top:.5rem">${slots.map(s => `<button class="chip ${S.slot === s ? "on" : ""}" data-s="${s}">${s}</button>`).join("")}</div>
      <p class="eyebrow" style="margin-top:1rem">PAY</p><div class="row" style="margin-top:.5rem"><button class="chip ${S.pay === "PICKUP" ? "on" : ""}" data-pay="PICKUP">At pickup</button><button class="chip ${S.pay === "WRISTBAND" ? "on" : ""}" data-pay="WRISTBAND">Wristband</button></div>
      <div class="row between" style="margin:1rem 0 .3rem"><span class="muted">Total</span><b style="font-size:1.25rem">${money(total())}</b></div><p class="faint" style="font-size:.75rem">Held 15 minutes past ${S.slot}.</p>
      <div style="display:grid;gap:.6rem;margin-top:1rem"><input class="field" id="fn" placeholder="Your name"><input class="field" id="fe" type="email" placeholder="Email"><button class="btn block" id="place" ${ls.length ? "" : "disabled"}>Place order</button></div></aside></section>`;
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { S.cat = b.dataset.c; paint(); });
    m.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { S.slot = b.dataset.s; paint(); });
    m.querySelectorAll("[data-pay]").forEach(b => b.onclick = () => { S.pay = b.dataset.pay; paint(); });
    m.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const id = b.dataset.q; S.cart[id] = Math.max(0, Math.min(20, (S.cart[id] || 0) + Number(b.dataset.d))); S.placed = null; paint(); });
    $("#fn").value = S.fname || store.get("name", ""); $("#fe").value = S.femail || store.get("email", "");
    $("#fn").oninput = e => { S.fname = e.target.value; }; $("#fe").oninput = e => { S.femail = e.target.value; };
    $("#place").onclick = () => {
      const name = ($("#fn").value || "").trim(), email = ($("#fe").value || "").trim().toLowerCase();
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Add your name and a valid email so we can hold the order.", true);
      const o = { id: code("GO", 4), items: lines().map(l => ({ name: l.name, qty: l.qty, price: Number(l.price) })), slot: S.slot, total: total(), pay: S.pay, status: "preparing", name, email, at: new Date().toISOString() };
      store.set("orders", [o, ...store.get("orders", [])]); store.set("email", email); store.set("name", name);
      S.cart = {}; S.placed = o; toast("Order placed — see My Pass."); paint();
    };
  };
  paint();
}

/* ---- my pass ---- */
async function gPass(m) {
  let email = store.get("email", ""), who = "";
  const paint = () => {
    const passes = store.get("passes", []).filter(p => p.email === email), orders = store.get("orders", []).filter(o => o.email === email);
    m.innerHTML = gHero("My Pass", 'Your pass, <span class="cyan">in your pocket.</span>', "Passes and food orders booked on this device. Enter the email you used to open them.", "wheel") + `
    <section class="g-wrap g-sec" style="display:grid;gap:1.5rem">
      <form class="card p5" id="lk" style="display:flex;gap:.75rem;flex-wrap:wrap;align-items:flex-end"><label class="grow" style="min-width:240px"><span class="lbl">Email</span><input class="field" id="le" type="email" placeholder="you@example.com" value="${esc(email)}"></label><button class="btn">Open my pass</button></form>
      <div><h2 style="font-size:1.3rem;font-weight:800;margin-bottom:.8rem">🎟 E-passes</h2><div class="grid g2">${passes.map(p => `<article class="card card-glow p5"><div class="row between"><b>${PASSES[p.pass]?.name || p.pass} × ${p.qty}</b>${pill(p.status === "confirmed" ? "ok" : "warn", p.status === "confirmed" ? "Confirmed" : "Pay at gate")}</div><div class="code" style="margin-top:.6rem">${esc(p.code)}</div><p class="muted" style="font-size:.85rem;margin-top:.3rem">${fmtDate(p.date)} · ${esc(p.name)} · ${money(p.total)}</p></article>`).join("") || `<div class="card empty">No passes for this email yet. <a class="cyan" href="#/tickets">Book one →</a></div>`}</div></div>
      <div><h2 style="font-size:1.3rem;font-weight:800;margin-bottom:.8rem">🍔 Food orders</h2><div class="grid g2">${orders.map(o => `<article class="card p5"><div class="row between"><b>${esc(o.id)}</b>${pill("warn", pretty(o.status))}</div><p class="muted" style="font-size:.85rem;margin:.4rem 0">${o.items.map(i => i.qty + "× " + esc(i.name)).join(", ")}</p><div class="row between"><span class="muted" style="font-size:.85rem">Pickup ${esc(o.slot)} · ${o.pay === "WRISTBAND" ? "Wristband" : "At pickup"}</span><b class="cyan">${money(o.total)}</b></div></article>`).join("") || `<div class="card empty">No food orders yet. <a class="cyan" href="#/food">Pre-order →</a></div>`}</div></div>
      <p class="faint" style="font-size:.8rem">Demo data is stored in this browser only. Wristband balances are managed by staff in the console.</p></section>`;
    $("#lk").onsubmit = e => { e.preventDefault(); email = $("#le").value.trim().toLowerCase(); store.set("email", email); paint(); };
  };
  paint();
}

/* ---- router ---- */
const PAGES = { "/": gHome, "/attractions": gAttractions, "/tickets": gTickets, "/food": gFood, "/pass": gPass };
function route() {
  const path = (location.hash || "#/").slice(1) || "/";
  if (path.startsWith("/staff")) { session ? (view = landing(session.role), renderShell()) : renderLogin(); return; }
  const fn = PAGES[path] || gHome;
  const m = frame(PAGES[path] ? path : "/", "");
  m.innerHTML = '<div class="g-wrap g-sec muted">Loading…</div>';
  safe(async () => { await fn(m); })();
  if (!location.hash.includes("shows")) scrollTo(0, 0);
}
window.addEventListener("hashchange", () => { menuOpen = false; route(); });
route();
