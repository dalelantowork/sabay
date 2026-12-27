'use strict';
/* Photo logging. Everything runs on the phone: photos are never uploaded or saved. */
/* ---------- recognizer ---------- */
const EYE = 'sabay.eye';
let net = null, netTry = null, seen = null;
const eyes = () => { if (!seen) try { seen = JSON.parse(MEMO().getItem(EYE)) || []; } catch (e) { seen = []; } return seen; };
const MEMO = () => localStorage;
const b64 = u => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function bytes(f) { if (self.EMBED) return unb64(self.EMBED[f]); const r = await fetch(f); if (!r.ok) throw new Error(f); return new Uint8Array(await r.arrayBuffer()); }
function loadNet() {
  return netTry ??= (async () => {
    const [w, m] = await Promise.all([bytes('food-net.wasm'), bytes('food-model.bin')]), x = (await WebAssembly.instantiate(w, {})).instance.exports;
    const p = x.alloc(m.length); new Uint8Array(x.memory.buffer).set(m, p); if (!x.init(p)) throw new Error('model'); net = { x, inp: x.alloc(192 * 192 * 12) }; return net;
  })().catch(e => { netTry = null; throw e; });
}
function look(cv, box) { // guesses for one part of the photo
  const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  let s = Math.max(box.w, box.h) * 1.12; const cx = box.x + box.w / 2, cy = box.y + box.h / 2, w = Math.min(s, cv.width), h = Math.min(s, cv.height);
  g.drawImage(cv, Math.max(0, Math.min(cv.width - w, cx - w / 2)), Math.max(0, Math.min(cv.height - h, cy - h / 2)), w, h, 0, 0, 192, 192);
  const d = g.getImageData(0, 0, 192, 192).data, v = new Float32Array(net.x.memory.buffer, net.inp, 110592); for (let i = 0, j = 0; i < d.length; i += 4) { v[j++] = d[i] / 128 - 1; v[j++] = d[i + 1] / 128 - 1; v[j++] = d[i + 2] / 128 - 1; }
  const o = Float32Array.from(new Float32Array(net.x.memory.buffer, net.x.run(net.inp), 2024)), e = new Float32Array(net.x.memory.buffer, net.x.embedding(), 1024);
  let n = 0; for (const a of e) n += a * a; n = Math.sqrt(n) || 1; const q = Uint8Array.from(e, a => Math.min(255, Math.round(a / n * 600)));
  const mx = Math.max(...o); let sum = 0; for (let i = 0; i < o.length; i++) sum += o[i] = Math.exp(o[i] - mx);
  const sc = {}; for (const [i, fs] of Object.entries(SNAP)) fs.forEach((f, r) => { sc[f] = (sc[f] || 0) + o[i] / sum * (1 - r * .05); });
  const best = {}; for (const s of eyes()) { const u = s.u ??= unb64(s.v); let a = 0, b = 0, c2 = 0; for (let i = 0; i < 1024; i++) { a += u[i] * q[i]; b += u[i] * u[i]; c2 += q[i] * q[i]; } best[s.f] = Math.max(best[s.f] || 0, a / Math.sqrt(b * c2 || 1)); }
  for (const [f, sim] of Object.entries(best)) { const l = Math.max(0, Math.min(1, (sim - .62) / .2)); if (l) sc[f] = Math.max(sc[f] || 0, l * .95) + l * .2; }
  return { e: b64(q), g: Object.entries(sc).filter(([f, p]) => p > .015 && food(f)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f, p]) => ({ f, p, mine: (best[f] || 0) > .7 })) };
}
function learn(f, e) {
  if (!e) return; const l = eyes(); l.push({ f, v: e }); const same = l.filter(s => s.f === f); if (same.length > 10) l.splice(l.indexOf(same[0]), 1); while (l.length > 250) l.shift();
  try { MEMO().setItem(EYE, JSON.stringify(l.map(({ f, v }) => ({ f, v })))); } catch (e2) { l.pop(); }
}

/* ---------- size ---------- */
const CARD = 8.56; // an ATM or ID card is always 8.56 cm long
const refs = () => [...(S.me.finger ? [{ id: 'finger', n: 'My finger', cm: S.me.finger, i: 'hand-finger' }] : []), ...S.dishes.map((d, i) => ({ id: 'd' + i, n: d.n, cm: d.cm, i: 'bowl' })), { id: 'card', n: 'ATM or ID card', cm: CARD, i: 'credit-card' }];
const density = f => { const c = f.u.find(u => /^cup/.test(u[0])); if (c && !f.x) return c[1] / 237; return { Soup: 1, Drinks: 1, Fruit: .7, Vegetables: .55, Noodles: .75, 'Rice and bread': .35, Snacks: .25, Sweets: .6 }[f.g] || .85; };
const pieces = f => f.x || !/^(cup|half cup|bowl|small bowl|serving|glass|mug|100 g|tbsp|tsp|oz|quarter cup)/.test(f.u[0][0]);
const wet = f => f.g === 'Soup' || f.i === 'ramenbowl';
const HIGH = [['Flat', 1, .95], ['1 finger high', 1.6, .85], ['2 fingers high', 3.2, .7], ['Piled high', 5, .5]], DEEP = [['Shallow', 2.5, .75], ['Half full', 3.5, .7], ['Full bowl', 5.5, .65]];
function area(p) { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j].x + p[i].x) * (p[j].y - p[i].y); return Math.abs(a / 2); }
const bounds = p => { const x = p.map(q => q.x), y = p.map(q => q.y), a = Math.min(...x), b = Math.min(...y); return { x: a, y: b, w: Math.max(...x) - a, h: Math.max(...y) - b }; };

/* ---------- screen ---------- */
let P = null; // current photo
const dlg = () => $('#snap');
function openSnap(meal) { P = { meal: meal ?? guessMeal(), items: [], step: 'start' }; const d = dlg(); if (!d.open) d.showModal(); loadNet().catch(() => {}); drawSnap(); }
function closeSnap() { P = null; dlg().close(); render(); }
function pickPhoto(camera) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (camera) i.capture = 'environment';
  i.onchange = async () => {
    const f = i.files[0]; if (!f || !P) return; const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); P.cv = c; P.items = []; P.circ = null; P.whole = false; P.scale = 0; P.step = 'ref'; P.ref = null; drawSnap(); };
    im.onerror = () => { URL.revokeObjectURL(url); toast('That photo could not be opened. Try another one.'); }; im.src = url;
  };
  i.click();
}
const guideArt = `<svg class="art" viewBox="0 0 300 170" role="img" aria-label="A plate of food seen from above with a finger lying flat beside it"><circle cx="130" cy="85" r="76" fill="var(--enamel)" stroke="var(--track)" stroke-width="9"/><path d="M78 78c4-28 40-38 58-22s8 46-16 52-46-4-42-30z" fill="#FFF3CE" stroke="#1F4FB4" stroke-width="3" stroke-dasharray="6 5"/><path d="M142 104c10-16 40-14 42 4s-20 26-34 20-14-14-8-24z" fill="#B5651D" stroke="#1F4FB4" stroke-width="3" stroke-dasharray="6 5"/><path d="M233 160V54a13 13 0 0 1 26 0v106z" fill="#E8B48C"/><path d="M237 52a9 9 0 0 1 18 0v8h-18z" fill="#F7DCC8"/><path d="M275 42v72M268 42h14M268 114h14" stroke="var(--ink)" stroke-width="2.5" fill="none"/><path d="M236 114h20" stroke="#B97F56" stroke-width="2"/></svg>`;
function drawSnap() {
  const d = dlg(), t = $('#toast'); if (d.contains(t)) document.body.append(t);
  const head = (h, back) => `<div class="bar"><h1>${h}</h1><button class="link" data-snap="${back ? 'back' : 'close'}">${back ? 'Back' : 'Close'}</button></div>`;
  if (P.step === 'start') {
    d.innerHTML = head('Photo of your food') + `<div class="res stack" style="padding-top:1rem">${guideArt}<ol class="how"><li><h3>Lay your finger flat beside the food</h3><p>Same height as the plate. A saved plate or an ATM card works too.</p></li><li><h3>Shoot from straight above</h3><p>Angled photos make portions look bigger or smaller.</p></li><li><h3>Tap each food</h3><p>The app suggests what it is and estimates the calories.</p></li></ol>
    <button class="btn" data-snap="cam">${ic('camera')} Take a photo</button><button class="btn quiet" data-snap="lib">Choose from gallery</button>
    <button class="row" data-snap="finger"><span>Your finger<small>${S.me.finger ? `${S.me.finger} cm from tip to middle knuckle` : 'Measure it once for better portions'}</small></span><b>${S.me.finger ? 'Change' : 'Set up'}</b></button>
    <p class="soft small">Your photos stay on this phone and aren’t saved.</p></div>`; return;
  }
  const title = { ref: 'What shows the size?', trace: 'Tap a food', food: 'What is it?', size: 'How much?', list: 'Your plate' }[P.step];
  d.innerHTML = head(title, true) + '<div class="photo"><canvas></canvas><canvas class="loupe" width="220" height="220" hidden></canvas></div><div class="res panel"></div>';
  const cv = $('.photo canvas', d); setTimeout(paint); touch(cv); panel();
}
function view() { // fit the photo to the screen
  const c = $('.photo canvas', dlg()), b = c.parentElement.getBoundingClientRect(), r = devicePixelRatio || 1, k = Math.min(b.width / P.cv.width, b.height / P.cv.height);
  const w = P.cv.width * k, h = P.cv.height * k; c.style.width = w + 'px'; c.style.height = h + 'px'; c.width = Math.round(w * r); c.height = Math.round(h * r); return { c, k: k * r };
}
function line(g, pts, k, col, close) { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x * k, p.y * k)); if (close) g.closePath(); g.lineJoin = g.lineCap = 'round'; const r = devicePixelRatio || 1; g.lineWidth = 6 * r; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); g.lineWidth = 3 * r; g.strokeStyle = col; g.stroke(); }
function paint() {
  if (!P || !P.cv || !$('.photo canvas', dlg())) return; const { c, k } = view(), g = c.getContext('2d'), r = devicePixelRatio || 1; g.drawImage(P.cv, 0, 0, c.width, c.height);
  P.items.forEach((it, i) => { if (!it.poly) return; line(g, it.poly, k, '#1D8A4C', true); const b = bounds(it.poly), x = (b.x + b.w / 2) * k, y = (b.y + b.h / 2) * k; g.beginPath(); g.arc(x, y, 14 * r, 0, 7); g.fillStyle = '#1D8A4C'; g.fill(); g.fillStyle = '#fff'; g.font = `700 ${15 * r}px Bricolage, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y + r); });
  if (P.step === 'ref' && P.ref) { line(g, P.h, k, '#1F4FB4'); for (const h of P.h) { g.beginPath(); g.arc(h.x * k, h.y * k, 13 * r, 0, 7); g.fillStyle = 'rgba(31,79,180,.35)'; g.fill(); g.lineWidth = 3 * r; g.strokeStyle = '#fff'; g.stroke(); g.beginPath(); g.arc(h.x * k, h.y * k, 3 * r, 0, 7); g.fillStyle = '#fff'; g.fill(); } }
  if (P.step === 'trace' && P.circ) { const q = P.circ; line(g, ring360(q), k, '#1F4FB4', true); g.beginPath(); g.arc((q.x + q.r) * k, q.y * k, 14 * r, 0, 7); g.fillStyle = '#1F4FB4'; g.fill(); g.lineWidth = 3 * r; g.strokeStyle = '#fff'; g.stroke(); }
  if (P.cur && P.cur.length > 1 && !P.whole) line(g, P.cur, k, '#1F4FB4', P.step !== 'trace');
}
const ring360 = q => Array.from({ length: 48 }, (_, i) => ({ x: Math.max(0, Math.min(P.cv.width, q.x + q.r * Math.cos(i / 24 * Math.PI))), y: Math.max(0, Math.min(P.cv.height, q.y + q.r * Math.sin(i / 24 * Math.PI))) }));
function touch(cv) {
  let grab = -1; const pt = e => { const b = cv.getBoundingClientRect(), k = P.cv.width / b.width; return { x: Math.max(0, Math.min(P.cv.width, (e.clientX - b.left) * k)), y: Math.max(0, Math.min(P.cv.height, (e.clientY - b.top) * k)), k }; };
  const lp = $('.loupe', dlg()), zoom = p => { lp.hidden = false; lp.style.left = p.x < P.cv.width / 2 ? 'auto' : '8px'; lp.style.right = p.x < P.cv.width / 2 ? '8px' : 'auto'; const g = lp.getContext('2d'), s = P.cv.width / 9; g.fillStyle = '#000'; g.fillRect(0, 0, 220, 220); g.drawImage(P.cv, p.x - s / 2, p.y - s / 2, s, s, 0, 0, 220, 220); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(110, 90); g.lineTo(110, 130); g.moveTo(90, 110); g.lineTo(130, 110); g.stroke(); };
  cv.onpointerdown = e => {
    if (!P) return; const p = pt(e);
    if (P.step === 'ref' && P.ref) { const d = P.h.map(h => Math.hypot(h.x - p.x, h.y - p.y)); grab = d[0] < d[1] ? 0 : 1; if (d[grab] > 70 * p.k) { grab = -1; return; } P.off = { x: P.h[grab].x - p.x, y: P.h[grab].y - p.y }; }
    else if (P.step === 'trace') {
      const q = P.circ, near = q && Math.hypot(q.x + q.r - p.x, q.y - p.y) < 34 * p.k, inside = q && Math.hypot(q.x - p.x, q.y - p.y) < q.r;
      if (near) grab = 7; else if (inside) { grab = 8; P.off = { x: q.x - p.x, y: q.y - p.y }; } else { P.cur = [p]; grab = 9; }
    } else return;
    cv.setPointerCapture(e.pointerId); e.preventDefault();
  };
  cv.onpointermove = e => {
    if (grab < 0 || !P) return; const p = pt(e);
    if (grab === 7) { P.circ.r = Math.max(P.cv.width * .03, Math.hypot(P.circ.x - p.x, P.circ.y - p.y)); paint(); return; }
    if (grab === 8) { P.circ.x = p.x + P.off.x; P.circ.y = p.y + P.off.y; paint(); return; }
    if (grab === 9) { const l = P.cur[P.cur.length - 1]; if (Math.hypot(l.x - p.x, l.y - p.y) > 3 * p.k) P.cur.push(p); } else { P.h[grab] = { x: Math.max(0, Math.min(P.cv.width, p.x + P.off.x)), y: Math.max(0, Math.min(P.cv.height, p.y + P.off.y)) }; zoom(P.h[grab]); }
    paint();
  };
  cv.onpointerup = cv.onpointercancel = () => {
    if (grab === 9) { const p = P.cur, b = bounds(p); if (Math.max(b.w, b.h) < P.cv.width * .06) { const m = P.cv.width * .17; P.circ = { x: Math.min(p[0].x, P.cv.width - m * .6), y: p[0].y, r: Math.min(m, Math.max(P.cv.width * .06, P.cv.width - p[0].x - 8)) }; P.cur = null; paint(); panel(); } else if (area(p) < P.cv.width * P.cv.height * .002) { P.cur = null; paint(); toast('Tap the food, or draw a full loop around it.'); } else { P.step = 'food'; P.q = ''; identify(); } }
    grab = -1; if (lp) lp.hidden = true;
  };
}
async function identify() {
  P.guess = null; drawSnap(); const mine = P;
  try { await loadNet(); await new Promise(r => setTimeout(r, 30)); if (P !== mine || P.step !== 'food') return; P.guess = look(P.cv, bounds(P.cur)); } catch (e) { if (P === mine) P.guess = { g: [], fail: true }; }
  if (P === mine && P.step === 'food') panel();
}
function startRef(r) { P.ref = r; const w = P.cv.width, h = P.cv.height; P.h = r.id.startsWith('d') ? [{ x: w * .15, y: h * .5 }, { x: w * .85, y: h * .5 }] : [{ x: w * .8, y: h * .35 }, { x: w * .8, y: h * .6 }]; panel(); paint(); }
function panel() {
  const el = $('.panel', dlg()); if (!el) return;
  if (P.step === 'ref') {
    const tip = !P.ref ? '' : P.ref.id === 'finger' ? 'Drag one dot to your <strong>fingertip</strong> and the other to your <strong>middle knuckle</strong>.' : P.ref.id === 'card' ? 'Drag the dots to the two ends of the card’s <strong>long side</strong>.' : `Drag the dots to the <strong>left and right edges</strong> of ${esc(P.ref.n)}.`;
    el.innerHTML = `<div class="chips">${refs().map((r, i) => `<button data-ref="${i}" aria-pressed="${!!P.ref && P.ref.id === r.id}">${ic(r.i)}${esc(r.n)}</button>`).join('')}${S.me.finger ? '' : `<button data-snap="finger">${ic('hand-finger')}Set up my finger</button>`}<button data-snap="dish">${ic('plus')}Add a plate or bowl</button></div>${tip ? `<p>${tip}</p><button class="btn" data-snap="scaled">Next</button>` : '<p class="soft">Choose what’s in the photo, so the app knows how big things are.</p>'}<button class="link" data-snap="noref">Nothing in the photo for size</button>`;
  } else if (P.step === 'trace') el.innerHTML = `${P.circ ? '<p>Drag the <strong>dot</strong> until the circle fits the food. Drag inside the circle to move it.</p><button class="btn" data-snap="circ">Next</button>' : `<p>Tap <strong>one food</strong> in the photo. Do each food separately.</p>${P.items.length ? '' : '<button class="btn quiet" data-snap="whole">There’s only one food</button>'}<p class="soft small">Odd shape? Draw a loop around it with your finger instead.</p>`}${P.items.length ? '<button class="btn quiet" data-snap="list">Back to my plate</button>' : ''}`;
  else if (P.step === 'food') {
    const g = P.guess;
    el.innerHTML = `${!g ? '<p class="soft" role="status">Looking at your food…</p>' : g.g.length ? `<div>${g.g.map(({ f, mine }) => { const x = food(f); return `<button class="row" data-is="${esc(f)}"><span>${esc(x.n)}<small>${mine ? 'You’ve logged this look before' : `${fmt(x.k)} calories per ${x.x ? 'serving' : '100 g'}`}</small></span>${ic('chevron-right')}</button>`; }).join('')}</div>` : `<p>${g.fail ? 'Recognition didn’t load. Search for the food instead.' : 'Not sure what this is. Search for it and the app will remember how it looks.'}</p>`}
    <input id="sq" type="search" autocomplete="off" placeholder="Something else? Search" aria-label="Search food" value="${esc(P.q || '')}"><div id="sr"></div>`;
    $('#sq', el).oninput = e => { P.q = e.target.value; const r = P.q.trim() ? find(P.q) : { main: [], more: [] }; $('#sr', el).innerHTML = [...r.main, ...r.more].slice(0, 12).map(x => `<button class="row" data-is="${esc(x.i)}"><span>${esc(x.n)}</span><b>${fmt(x.k * x.u[0][1] / 100)}</b></button>`).join(''); };
  } else if (P.step === 'size') sizePanel(el);
  else if (P.step === 'list') {
    const lo = P.items.reduce((a, i) => a + i.lo, 0), hi = P.items.reduce((a, i) => a + i.hi, 0), k = P.items.reduce((a, i) => a + i.k, 0);
    el.innerHTML = `<div class="big"><b>${fmt(k)}</b><span>calories</span></div>${hi - lo > 20 ? `<p class="soft small">Likely between ${fmt(lo)} and ${fmt(hi)}. Oil and sauce you can’t see may add more.</p>` : ''}
    <div>${P.items.map((it, i) => `<button class="row" data-item="${i}"><span>${i + 1}. ${esc(it.f.n)}<small>${it.gram ? it.q + ' g' : `${it.q} × ${esc(it.unit)}`}. Tap to remove</small></span><b>${fmt(it.k)}</b></button>`).join('')}</div>
    <button class="btn quiet" data-snap="another">${ic('plus')} Add another food</button><div class="field"><label for="sm">Meal</label><select id="sm">${MEALS.map((m, i) => `<option value="${i}" ${i === P.meal ? 'selected' : ''}>${m}</option>`).join('')}</select></div><button class="btn" data-snap="save">Save meal</button>`;
    $('#sm', el).onchange = e => { P.meal = +e.target.value; };
  }
}
function pickFood(id) { const f = food(id); P.f = f; P.step = 'size'; P.lvl = 1; P.count = !P.scale || P.whole || pieces(f); P.ui = 0; P.n = 1; P.fix = null; drawSnap(); }
function measure() {
  const f = P.f; if (P.count) { const u = f.u[P.ui]; return { q: P.n, unit: u[0], gram: false, g: P.n * u[1], er: 0 }; }
  const cm2 = area(P.cur) / P.scale ** 2, [, h, sh] = (wet(f) ? DEEP : HIGH)[P.lvl], g = P.fix ?? Math.max(5, Math.round(cm2 * h * sh * density(f) / 5) * 5); return { q: g, unit: 'grams', gram: true, g, er: P.fix == null ? .3 : .1 };
}
function sizePanel(el) {
  const f = P.f, m = measure(), k = f.k * m.g / 100, can = P.scale && !P.whole && !f.x, L = wet(f) ? DEEP : HIGH;
  el.innerHTML = `<h2>${esc(f.n)}</h2><div class="big"><b>${fmt(k)}</b><span>calories</span></div>${m.er ? `<p class="soft small">Likely ${fmt(k * (1 - m.er))} to ${fmt(k * (1 + m.er))}</p>` : ''}
  ${P.count ? `<div class="field"><label for="su">Portion</label><select id="su">${f.u.map((u, i) => `<option value="${i}" ${i === P.ui ? 'selected' : ''}>${esc(u[0])}</option>`).join('')}</select></div><div class="step"><button data-cnt="-1" aria-label="Less">−</button><output>${P.n}</output><button data-cnt="1" aria-label="More">+</button></div>`
    : `<div class="field"><div class="lab">${wet(f) ? 'How full is the bowl?' : 'How high is it?'}</div><div class="chips">${L.map((x, i) => `<button data-lvl="${i}" aria-pressed="${i === P.lvl}">${x[0]}</button>`).join('')}</div></div><div class="step"><button data-gr="-10" aria-label="Less">−</button><output>${m.g} g</output><button data-gr="10" aria-label="More">+</button></div>`}
  ${can ? `<button class="link" data-snap="mode">${P.count ? 'Measure from the photo instead' : 'Count portions instead'}</button>` : ''}<button class="btn" data-snap="add">Add to plate</button>`;
  const s = $('#su', el); if (s) s.onchange = () => { P.ui = +s.value; sizePanel(el); };
}
function numberSheet(title, text, label, val, lo, hi, done, name) {
  const d = sheet(`<form class="stack" id="nf" novalidate><div><h1 style="font-size:1.5rem">${title}</h1><p class="soft" style="margin-top:.375rem">${text}</p></div>${name ? '<div class="field"><label for="nn">Name</label><input id="nn" maxlength="30" autocomplete="off" placeholder="Blue bowl"></div>' : ''}<div class="field"><label for="nv">${label}</label><input id="nv" inputmode="decimal" autocomplete="off" value="${val || ''}"></div><p class="err" role="alert" hidden></p><button class="btn">Save</button></form>`, title);
  $('#nf', d).onsubmit = e => { e.preventDefault(); const v = num($('#nv', d).value), er = $('.err', d), n = name ? $('#nn', d).value.trim() : ''; if (name && !n || !(v >= lo && v <= hi)) { er.textContent = name && !n ? 'Give it a name.' : `Enter a length from ${lo} to ${hi} cm.`; er.hidden = false; return; } done(Math.round(v * 10) / 10, n); if (!save()) return; d.close(); drawSnap(); };
}
const SNAPDO = {
  close: closeSnap, cam: () => pickPhoto(true), lib: () => pickPhoto(false),
  back() { if (P.step === 'ref') P.step = P.items.length ? 'list' : 'start'; else if (P.step === 'trace') P.step = P.items.length ? 'list' : 'ref'; else if (P.step === 'food') { P.step = 'trace'; P.cur = null; P.whole = false; } else if (P.step === 'size') P.step = 'food'; else if (P.step === 'list') { if (P.items.length) { askLeave(); return; } P.step = 'start'; } drawSnap(); },
  finger() { numberSheet('Measure your finger', 'Use a ruler on your pointing finger, from the tip to the middle knuckle, with the finger straight. It’s usually 4 to 6 cm. No ruler? An ATM card is 8.56 cm long.', 'Tip to middle knuckle, in cm', S.me.finger, 2.5, 9, v => { S.me.finger = v; }); },
  dish() { numberSheet('Add a plate or bowl', 'Measure straight across the top, edge to edge. You only do this once for each dish.', 'Width in cm', '', 5, 45, (v, n) => { S.dishes.push({ n, cm: v }); }, true); },
  scaled() { const px = Math.hypot(P.h[0].x - P.h[1].x, P.h[0].y - P.h[1].y); if (px < P.cv.width * .03) return toast('Move the dots further apart.'); P.scale = px / P.ref.cm; P.step = 'trace'; P.cur = null; drawSnap(); },
  noref() { P.scale = 0; P.step = 'trace'; P.cur = null; drawSnap(); }, list() { P.step = 'list'; P.cur = null; drawSnap(); }, another() { P.step = 'trace'; P.cur = null; P.circ = null; drawSnap(); },
  mode() { P.count = !P.count; panel(); },
  add() { const m = measure(), k = P.f.k * m.g / 100; P.items.push({ ...m, f: P.f, poly: P.whole ? null : P.cur, k, lo: k * (1 - m.er), hi: k * (1 + m.er), e: P.guess && P.guess.e }); P.cur = null; P.circ = null; P.whole = false; P.step = 'list'; drawSnap(); },
  circ() { P.cur = ring360(P.circ); P.whole = false; P.step = 'food'; P.q = ''; identify(); },
  whole() { const w = P.cv.width, h = P.cv.height, a = Math.min(w, h) * .45, x = w / 2, y = h / 2; P.whole = true; P.cur = [{ x: x - a, y: y - a }, { x: x + a, y: y - a }, { x: x + a, y: y + a }, { x: x - a, y: y + a }]; P.step = 'food'; P.q = ''; identify(); },
  save() {
    if (!P.items.length) return toast('Add at least one food first.');
    const r1 = x => Math.round(x * 10) / 10, k = day; let t = 0; S.log[k] = S.log[k] || [];
    for (const it of P.items) { const s = it.g / 100, f = it.f, e = { id: uid(), fid: f.i, n: f.n, unit: it.unit, gram: it.gram, q: it.q, m: P.meal, k: Math.round(f.k * s), p: r1(f.p * s), c: r1(f.c * s), f: r1(f.f * s), src: byId.has(f.i) ? undefined : strip(f) }; S.log[k].push(e); t += e.k; remember(f.i); learn(f.i, it.e); }
    stamp(k); if (!save()) return; const m = MEALS[P.meal].toLowerCase(); P = null; dlg().close(); if ($('#search').open) $('#search').close(); go('today'); toast(`Added ${fmt(t)} calories to ${m}`);
  }
};
function askLeave() { const d = sheet('<div class="stack"><h1 style="font-size:1.5rem">Leave without saving?</h1><p>The foods you added from this photo will be lost.</p><button class="btn" id="stay">Keep going</button><button class="btn risk" id="bye">Leave</button></div>', 'Leave without saving'); $('#stay', d).onclick = () => d.close(); $('#bye', d).onclick = () => { d.close(); closeSnap(); }; }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if (t.photo !== undefined) return openSnap(t.photo === '' ? undefined : +t.photo);
  if (!P) return;
  if (t.snap) SNAPDO[t.snap](); else if (t.ref) startRef(refs()[+t.ref]); else if (t.is) pickFood(t.is);
  else if (t.lvl) { P.lvl = +t.lvl; P.fix = null; panel(); } else if (t.cnt) { P.n = Math.max(.5, P.n + t.cnt * .5); panel(); } else if (t.gr) { P.fix = Math.max(5, measure().g + +t.gr); panel(); }
  else if (t.item) { P.items.splice(+t.item, 1); P.step = P.items.length ? 'list' : 'trace'; drawSnap(); }
});
addEventListener('resize', () => { if (P && P.cv) paint(); });

/* ---------- daily quests ---------- */
const protein = () => five(1.2 * S.profile.kg);
function quests(k) {
  const es = entries(k), pl = planFor(k), ate = total(es), pr = total(es, 'p'), goal = dayGoal(k), got = moved(k), main = [0, 1, 2].filter(m => es.some(e => e.m === m)).length, w = S.water[k] || 0, now = k === today();
  const lo = pl.target * (1 - RANGE), hi = pl.target * (1 + RANGE), inr = ate >= lo && ate <= hi, last = Object.keys(S.weights).filter(d => d < k).sort().pop();
  const q = [];
  if (goal) q.push({ id: 'burn', i: 'flame', t: `Burn ${fmt(goal)} calories`, s: got >= goal * .95 ? `${fmt(got)} burned` : got ? `${fmt(got)} so far, ${fmt(goal - got)} to go` : planned(k).map(e => `${EX[e.x].n.toLowerCase()} ${e.min} min`).join(' + '), p: got / goal, d: got >= goal * .95, a: 'pick' });
  else q.push({ id: 'burn', i: 'stretching', t: S.move ? 'Rest day: stretch 10 minutes' : 'Move for 10 minutes', s: 'Any exercise counts', p: doneList(k).length ? 1 : 0, d: doneList(k).length > 0, a: 'pick' });
  q.push({ id: 'food', i: 'tools-kitchen-2', t: `Eat about ${fmt(pl.target)} calories`, s: ate > hi ? 'Over for today. Tomorrow is a fresh start.' : inr ? main === 3 || !now ? `${fmt(ate)} eaten, right on target` : `${fmt(ate)} eaten. Log all 3 meals to finish` : `${fmt(ate)} eaten. Reach at least ${fmt(lo)}`, p: ate / lo, d: inr && (main === 3 || !now) });
  q.push({ id: 'meals', i: 'camera', t: 'Log 3 meals', s: main === 3 ? 'Breakfast, lunch and dinner logged' : `${main} of 3 logged`, p: main / 3, d: main === 3, a: 'photo' });
  q.push({ id: 'protein', i: 'meat', t: `Eat ${protein()} g of protein`, s: `${fmt(pr)} g so far. Helps you keep muscle and feel full`, p: pr / protein(), d: pr >= protein() });
  q.push({ id: 'water', i: 'droplet', t: 'Drink 8 glasses of water', s: `${w} of 8`, p: w / 8, d: w >= 8, a: 'water' });
  if (S.goal && (!last || daysBetween(last, k) >= 7)) q.push({ id: 'weigh', i: 'scale', t: 'Weekly weigh-in', s: S.weights[k] ? `${S.weights[k]} kg logged` : 'Best in the morning', p: S.weights[k] ? 1 : 0, d: !!S.weights[k], a: 'weigh' });
  return q;
}
const questRow = q => `<div class="mrow quest ${q.d ? 'done' : ''}"><button class="mopen" data-quest="${q.a || 'food'}">${ic(q.i, 'chip')}<span>${q.t}<small>${q.s}</small><i class="qbar"><i style="width:${Math.min(100, Math.round(q.p * 100))}%"></i></i></span></button>${q.a === 'water' && !q.d ? `<button class="plus" data-quest="water" aria-label="Add a glass of water">+1</button>` : `<span class="tick" role="img" aria-label="${q.d ? 'Done' : 'Not done yet'}">${ic('check')}</span>`}</div>`;
function questStrip() {
  const q = quests(today()), n = q.filter(x => x.d).length, nx = q.find(x => !x.d), sl = slip(), g = S.goal;
  return `<button class="goalrow strip" data-tab="goal">${n === q.length ? ic('trophy', 'chip warm') : ic('target', 'chip')}<span>${n === q.length ? 'All quests done today!' : `Today’s quests: ${n} of ${q.length}`}<small>${nx ? 'Next: ' + nx.t.charAt(0).toLowerCase() + nx.t.slice(1) : 'Perfect day. See you tomorrow.'}</small><i class="dots">${q.map(x => `<i class="${x.d ? 'on' : ''}"></i>`).join('')}</i></span>${ic('chevron-right')}</button>${g && sl && sl.late <= Math.max(4, sl.left * .03) ? `<p class="soft small ontrack">Big goal: on track for ${goalKg(g)} kg by ${longDate(g.due)}</p>` : ''}`;
}
const perfect = () => Object.values(S.wins).filter(w => w.includes('all')).length;
function steps() { // the big goal, one kilo at a time
  const g = S.goal, p = S.profile; if (!g || g.done) return []; const to = goalKg(g), jump = g.from - to > 12 ? 2 : 1, out = []; for (let k = Math.ceil(g.from) - jump; k > to + .05; k -= jump) if (k < g.from) out.push(k); out.push(to);
  const path = track(p, Math.max(to + .01, nowKg()), to, plan(p).target, S.move); return out.map(kg => { const i = path ? path.findIndex(x => x <= kg + .001) : -1; return { kg, d: p.kg <= kg + .05, on: i >= 0 ? shift(today(), i) : null }; });
}
function viewGoal() {
  const k = today(), q = quests(k), n = q.filter(x => x.d).length, w = Object.entries(S.weights).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8), st = steps(), nx = st.find(s => !s.d), pf = perfect();
  return `<div class="pad set"><div><p class="soft">${dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>Today’s quests</h1><p class="soft">${n === q.length ? 'All done. Perfect day!' : `${n} of ${q.length} done.`}${pf ? ` Perfect days so far: ${pf}.` : ''}</p></div>
  <div class="today">${q.map(questRow).join('')}</div>
  <section class="super"><h2>Your big goal</h2>${goalCard() || '<p class="soft">Goal weights are for adults. Your target keeps your weight steady.</p>'}</section>
  ${st.length > 1 && !reached(S.goal, S.profile) ? `<section><h2>One kilo at a time</h2><p class="soft small">${nx ? `Next up: ${nx.kg} kg${nx.on ? `, about ${longDate(nx.on)}` : ''}` : ''}</p><ol class="miles">${st.map(s => `<li class="${s.d ? 'done' : s === nx ? 'next' : ''}">${ic(s.d ? 'check' : s.kg === goalKg(S.goal) ? 'trophy' : 'flag')}<span>${s.kg} kg</span><small>${s.d ? 'Reached' : s.on ? longDate(s.on) : ''}</small></li>`).join('')}</ol></section>` : ''}
  ${S.goal && !S.goal.done && !reached(S.goal, S.profile) ? '<button class="btn quiet" data-do="goal">Change goal or exercise</button>' : ''}
  <section><h2>Weight log</h2>${w.length ? `<dl class="path">${w.map(([d, v]) => `<div><dt>${longDate(d)}</dt><dd>${v} kg</dd></div>`).join('')}</dl>` : '<p class="soft">Log your weight about once a week to see it here.</p>'}</section></div>`;
}
let winT;
function checkWins() { // celebrate each quest once
  clearTimeout(winT); winT = setTimeout(() => {
    if (!S.profile || document.querySelector('dialog[open]')) return; const k = today(), q = quests(k), had = S.wins[k] || [], neu = q.filter(x => x.d && !had.includes(x.id)); if (!neu.length) return;
    const all = q.every(x => x.d) && !had.includes('all'); S.wins[k] = [...had, ...neu.map(x => x.id), ...(all ? ['all'] : [])]; save(); render();
    if (navigator.vibrate) try { navigator.vibrate(all ? [80, 60, 80, 60, 200] : 60); } catch (e) { /* optional */ }
    if (all) { const n = perfect(), d = sheet(`<div class="stack win"><div class="stamp">${ic('trophy')}</div><h1>Perfect day!</h1><p>You finished all ${q.length} quests${n > 1 ? `. That’s ${n} perfect days so far` : ', your first perfect day'}.</p><ul>${q.map(x => `<li>${ic('check')}${x.t}</li>`).join('')}</ul><button class="btn" id="ok">Nice!</button></div>`, 'Perfect day'); $('#ok', d).onclick = () => d.close(); confetti(d); }
    else { confetti(); toast(`Quest done: ${neu.map(x => x.t).join(', ')}!`); }
  }, 450);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-quest]'); if (!b) return; const a = b.dataset.quest;
  if (a === 'pick') openPick(); else if (a === 'photo') openSnap(); else if (a === 'weigh') openWeigh(); else if (a === 'food') openSearch(guessMeal());
  else if (a === 'water') { const k = today(); if ((S.water[k] || 0) >= 8) return; S.water[k] = (S.water[k] || 0) + 1; save(); render(); }
});
