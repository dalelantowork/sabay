'use strict';
const KEY = 'sabay.v1';
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const ACT = { sit: [1.2, 'Mostly sitting', 'Desk work, little exercise'], light: [1.375, 'Lightly active', 'On your feet a bit, or exercise 1 to 3 days a week'], mod: [1.55, 'Active', 'Exercise 3 to 5 days a week'], very: [1.725, 'Very active', 'Hard exercise most days or physical work'] };
const GOAL = { gentle: [275, 'Lose slowly', 'About 0.25 kg a week, easiest to keep up'], steady: [550, 'Lose steadily', 'About 0.5 kg a week'], keep: [0, 'Stay at this weight', ''] };
const FLOOR = { f: 1200, m: 1500 };
const RANGE = 0.1; // within 10% of target counts as on target

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dparse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const shift = (k, n) => { const d = dparse(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- saved data ---------- */
const blank = () => ({ v: 1, profile: null, log: {}, plan: {}, foods: [], recent: [], backup: null, started: today() });
let S = load(), day = today(), lastToday = today(), tab = 'today';

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(blank(), s); } catch (e) { /* unreadable: start clean */ }
  return blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch (e) { toast('This phone could not save that. Free up some space and try again.'); return false; }
}
addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });

/* ---------- the math ---------- */
function plan(p) {
  const age = new Date().getFullYear() - p.born;
  const bmr = 10 * p.kg + 6.25 * p.cm - 5 * age + (p.sex === 'm' ? 5 : -161); // Mifflin-St Jeor
  const burn = Math.round(bmr * ACT[p.act][0] / 10) * 10;
  const bmi = p.kg / (p.cm / 100) ** 2;
  let why = '', cut = GOAL[p.goal][0];
  if (cut && age < 18) { cut = 0; why = 'Under 18, so this app keeps you at a maintenance target. Talk to a doctor before cutting calories.'; }
  else if (cut && bmi < 18.5) { cut = 0; why = 'Your weight is already low for your height, so the target is set to keep it steady.'; }
  let target = burn - cut;
  if (cut && target < FLOOR[p.sex]) { target = Math.min(burn, FLOOR[p.sex]); why = `Your target is held at ${fmt(target)}. Going lower makes it hard to eat enough nutrients.`; }
  return { burn, target: Math.round(target / 10) * 10, why };
}
const planFor = k => (k !== today() && S.plan[k]) || plan(S.profile);
const entries = k => S.log[k] || [];
const total = (list, m = 'k') => list.reduce((a, e) => a + e[m], 0);
function status(k) {
  const list = entries(k), { target } = planFor(k), eaten = total(list);
  if (!list.length) return { s: 'none', eaten, target };
  const r = eaten / target;
  return { s: r > 1 + RANGE ? 'over' : r >= 1 - RANGE ? 'in' : 'under', eaten, target };
}

/* ---------- foods ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const wide = WIDE.map(w => ({ i: 'w' + w[0], n: w[1], k: w[2], p: w[3], c: w[4], f: w[5], u: w[6].length ? w[6] : [['100 g', 100]], s: 'u' }));
const index = f => { f._n = norm(f.n); f._w = (f._n + ' ' + norm(f.a || '')).split(' '); return f; };
FOODS.forEach(index); wide.forEach(index);
const byId = new Map([...FOODS, ...wide].map(f => [f.i, f]));
const food = id => S.foods.find(f => f.i === id) || byId.get(id);
const strip = f => ({ i: f.i, n: f.n, s: f.s, k: f.k, p: f.p, c: f.c, f: f.f, u: f.u, x: f.x });

function near(a, b) { // at most one typo
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function find(q) {
  const ts = norm(q).split(' ').filter(Boolean); if (!ts.length) return { main: [], more: [] };
  const joined = ts.join(' ');
  const score = f => {
    let s = 0;
    for (const t of ts) {
      if (f._w.includes(t)) s += 3; else if (f._w.some(w => w.startsWith(t))) s += 2; else return -1;
      if (f._n.split(' ').some(w => w.startsWith(t))) s += 1.5;
    }
    if (f._n.startsWith(joined)) s += 4;
    if (f._n === joined) s += 4;
    if (f.i === 'rice') s += 2;
    const r = S.recent.indexOf(f.i); if (r >= 0) s += 3 - r / 20;
    return s - f._n.length / 60;
  };
  const rank = list => list.map(f => [score(f), f]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const mine = S.foods.map(f => index({ ...f }));
  let main = rank([...mine, ...FOODS]);
  const replaced = new Set(mine.map(f => f.from).filter(Boolean)); // your version hides the original
  main = main.filter(f => !replaced.has(f.i));
  if (!main.length) main = [...mine, ...FOODS].filter(f => !replaced.has(f.i) && ts.every(t => t.length > 3 && f._w.some(w => near(w, t) || near(w.slice(0, t.length), t)))).slice(0, 8);
  return { main: main.slice(0, 25), more: joined.length > 1 ? rank(wide).slice(0, 25) : [] };
}

/* ---------- drawing ---------- */
const COLORS = { under: '#1F4FB4', none: '#1F4FB4', in: '#1D8A4C', over: '#F2A900' };
function ring(st, r, w, size) {
  const c = 2 * Math.PI * r, f = Math.min(1, st.eaten / st.target || 0), m = size / 2;
  return `<circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${w}"/>` +
    (f > 0 ? `<circle class="arc" cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${COLORS[st.s]}" stroke-width="${w}" stroke-linecap="${f < 1 ? 'round' : 'butt'}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 ${m} ${m})"/>` : '');
}
function plate(st) {
  const left = st.target - st.eaten;
  return `<div class="plate" role="img" aria-label="${left >= 0 ? fmt(left) + ' calories left' : fmt(-left) + ' calories over'} of ${fmt(st.target)}">
  <svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="148" fill="var(--enamel)"/>${ring(st, 135, 21, 300)}
  <circle cx="150" cy="150" r="104" fill="none" stroke="var(--well)" stroke-width="5"/></svg>
  <div class="mid"><b>${fmt(Math.abs(left))}</b><span>${left >= 0 ? 'calories left' : 'calories over'}</span></div></div>`;
}
function verdict(k, st, pl, list) {
  const isToday = k === today(), diff = pl.burn - st.eaten;
  if (!list.length) return isToday ? '<p class="soft">Nothing logged yet. Tap + to add your first food.</p>' : '<p class="soft">Nothing logged this day.</p>';
  if (isToday) {
    if (st.s === 'in') return '<p><strong class="good">You’re on target today.</strong></p>';
    if (st.s === 'over') return '<p><strong class="over">Over for today.</strong> One day won’t undo your progress.</p>';
    return pl.burn > pl.target ? `<p class="soft">Eating up to your target still leaves a deficit of about ${fmt(pl.burn - pl.target)}.</p>` : '';
  }
  const d = Math.abs(diff) < 50 ? 'You ate about as much as you burned.' : diff > 0 ? `Deficit of about ${fmt(Math.round(diff / 10) * 10)} calories.` : `Surplus of about ${fmt(Math.round(-diff / 10) * 10)} calories.`;
  if (st.eaten < 0.6 * st.target) return '<p class="soft">This looks low. Add anything you missed.</p>';
  return `<p>${st.s === 'in' ? '<strong class="good">On target.</strong> ' : ''}${d}</p>`;
}
const dayName = k => k === today() ? 'Today' : k === shift(today(), -1) ? 'Yesterday' : dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const amount = e => e.gram ? `${fmt(e.q)} g` : `${+e.q.toFixed(2)} × ${e.unit}`;

function viewToday() {
  const pl = planFor(day), list = entries(day), st = status(day), end = day > shift(today(), -7) ? today() : shift(day, 3);
  let week = '';
  for (let i = 6; i >= 0; i--) {
    const k = shift(end, -i), s = status(k);
    week += `<button data-day="${k}" ${k === day ? 'aria-current="date"' : ''} aria-label="${dayName(k)}, ${s.s === 'none' ? 'nothing logged' : fmt(s.eaten) + ' calories'}"><span>${dparse(k).toLocaleDateString('en-US', { weekday: 'short' })}</span><svg viewBox="0 0 24 24" aria-hidden="true">${ring(s, 9, 4, 24)}</svg></button>`;
  }
  const prev = shift(day, -1);
  const meals = MEALS.map((m, mi) => {
    const es = list.filter(e => e.m === mi), y = entries(prev).filter(e => e.m === mi);
    return `<section class="meal"><header><h2>${m}</h2>${es.length ? `<span class="soft">${fmt(total(es))}</span>` : ''}<button class="link" data-addto="${mi}" aria-label="Add to ${m}">Add</button></header>` +
      es.map(e => `<button class="row" data-entry="${e.id}"><span>${esc(e.n)}<small>${esc(amount(e))}</small></span><b>${fmt(e.k)}</b></button>`).join('') +
      (!es.length && y.length ? `<button class="link small" data-repeat="${mi}">Repeat ${day === today() ? 'yesterday’s' : 'the day before’s'} ${m.toLowerCase()} (${fmt(total(y))})</button>` : '') + '</section>';
  }).join('');
  return `<div class="cloth"><h1 hidden>${dayName(day)}</h1><div class="week">${week}</div>${plate(st)}</div>
  <dl class="sums"><div><dt>Eaten</dt><dd>${fmt(st.eaten)}</dd></div><div><dt>Target</dt><dd>${fmt(pl.target)}</dd></div><div><dt>You burn</dt><dd>${fmt(pl.burn)}</dd></div></dl>
  <div class="verdict">${day !== today() ? `<p><strong>${dayName(day)}</strong></p>` : ''}${verdict(day, st, pl, list)}${list.length ? `<p class="soft small">Protein ${fmt(total(list, 'p'))} g, carbs ${fmt(total(list, 'c'))} g, fat ${fmt(total(list, 'f'))} g</p>` : ''}</div>
  ${backupNote()}${meals}`;
}
function backupNote() {
  const days = Object.values(S.log).filter(l => l.length).length;
  const since = S.backup ? (Date.now() - S.backup) / 864e5 : 99;
  if (days < 3 || since < 7) return '';
  return `<div class="note"><p>${S.backup ? 'It’s been a week since your last backup.' : 'Your log is only on this phone. Save a backup so you don’t lose it.'}</p><div class="acts"><button class="link" data-do="backup">Save backup</button></div></div>`;
}

/* ---------- setup ---------- */
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let skipInstall = false, installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (!$('#search').open && !$('#sheet').open && !S.profile && !$('form')) render(); });

function viewInstall() {
  return `<div class="cloth">${plate({ s: 'in', eaten: 80, target: 100 }).replace(/<div class="mid">.*?<\/div>/s, '<div class="mid"><b>Sabay</b></div>').replace(/aria-label="[^"]*"/, 'aria-label="Sabay"')}</div>
  <div class="pad stack" style="padding-top:1.5rem"><h1>Add Sabay to your home screen first</h1>
  ${isIOS ? '<ol style="margin:0;padding-left:1.25rem"><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose Add to Home Screen, then Add.</li><li>Open Sabay from your home screen.</li></ol><p class="soft">iPhone keeps the home screen app’s log separate from Safari’s, so set it up there.</p>'
    : installEvent ? '<button class="btn" data-do="install">Install Sabay</button>' : '<p>In Chrome, open the ⋮ menu and choose Add to Home screen or Install app. Then open Sabay from there.</p>'}
  <p class="soft">After that it works without internet.</p><button class="link" data-do="skip">Use it in the browser instead</button></div>`;
}
function profileForm(p, first) {
  const v = p || { sex: '', act: '', goal: 'gentle' }, ft = p && p.unit === 'ft', inches = p ? p.cm / 2.54 : 0;
  let f = Math.floor(inches / 12), i = Math.round(inches - f * 12); if (i === 12) { f++; i = 0; }
  const radios = (name, map) => Object.entries(map).map(([k, x]) => `<label><input type="radio" name="${name}" value="${k}" required ${v[name] === k ? 'checked' : ''}><span>${x[1]}${x[2] ? `<small>${x[2]}</small>` : ''}</span></label>`).join('');
  return `<form id="pf" class="stack" novalidate>
  <fieldset><legend>Sex</legend><div class="pick h"><label><input type="radio" name="sex" value="f" ${v.sex === 'f' ? 'checked' : ''}>Female</label><label><input type="radio" name="sex" value="m" ${v.sex === 'm' ? 'checked' : ''}>Male</label></div></fieldset>
  <div class="two"><div class="field"><label for="age">Age</label><input id="age" inputmode="numeric" autocomplete="off" value="${p ? new Date().getFullYear() - p.born : ''}"></div>
  <div class="field"><label for="kg">Weight in kg</label><input id="kg" inputmode="decimal" autocomplete="off" value="${p ? p.kg : ''}"></div></div>
  <div class="field"><div class="lab">Height</div><div class="two" id="hcm" ${ft ? 'hidden' : ''}><input id="cm" aria-label="Height in centimeters" placeholder="cm" inputmode="decimal" autocomplete="off" value="${p ? Math.round(p.cm) : ''}"><button type="button" class="link" data-unit="ft">Use feet and inches</button></div>
  <div id="hft" ${ft ? '' : 'hidden'}><div class="two"><input id="ft" aria-label="Feet" placeholder="feet" inputmode="numeric" autocomplete="off" value="${p ? f : ''}"><input id="in" aria-label="Inches" placeholder="inches" inputmode="decimal" autocomplete="off" value="${p ? i : ''}"></div><button type="button" class="link" data-unit="cm">Use centimeters</button></div></div>
  <fieldset><legend>How active are you?</legend><div class="pick">${radios('act', ACT)}</div></fieldset>
  <fieldset><legend>Goal</legend><div class="pick">${radios('goal', GOAL)}</div></fieldset>
  <p class="soft small">The target is an estimate, not medical advice. If you’re pregnant, breastfeeding, have a medical condition or have had an eating disorder, ask a doctor before cutting calories.</p>
  <p class="err" role="alert" hidden></p><button class="btn">${first ? 'Start' : 'Save changes'}</button></form>`;
}
function readProfile(form) {
  const g = id => num($('#' + id, form).value), r = n => (form.elements[n].value || '');
  const ft = !$('#hft', form).hidden, cm = ft ? (g('ft') * 12 + (g('in') || 0)) * 2.54 : g('cm'), age = Math.floor(g('age')), kg = g('kg');
  if (!r('sex')) return 'Choose a sex. The calorie formula needs it.';
  if (!(age >= 13 && age <= 100)) return 'Enter an age from 13 to 100.';
  if (!(kg >= 30 && kg <= 300)) return 'Enter a weight from 30 to 300 kg.';
  if (!(cm >= 120 && cm <= 230)) return ft ? 'Check your height in feet and inches.' : 'Enter a height from 120 to 230 cm.';
  if (!r('act')) return 'Choose how active you are.';
  return { sex: r('sex'), born: new Date().getFullYear() - age, kg, cm: Math.round(cm * 10) / 10, unit: ft ? 'ft' : 'cm', act: r('act'), goal: r('goal') };
}
function viewSetup() {
  return `<div class="pad stack" style="padding-top:calc(2rem + env(safe-area-inset-top))"><div><h1>Let’s work out your daily target</h1><p class="soft" style="margin-top:.5rem">This stays on your phone.</p></div>${profileForm(null, true)}<button class="link" data-do="restore">I have a backup to restore</button></div>`;
}

/* ---------- settings ---------- */
function viewSettings() {
  const pl = plan(S.profile), p = S.profile;
  return `<div class="pad set"><h1>Settings</h1>
  <section><h2>Your target</h2><p>${fmt(pl.target)} calories a day. You burn about ${fmt(pl.burn)}.</p>${pl.why ? `<p class="soft">${pl.why}</p>` : ''}<p class="soft">${p.kg} kg, ${ACT[p.act][1].toLowerCase()}, goal: ${GOAL[p.goal][1].toLowerCase()}. Update your weight every few weeks so the target stays right.</p><button class="btn quiet" data-do="profile">Edit details</button></section>
  <section><h2>Backup</h2><p class="soft">${S.backup ? 'Last saved ' + new Date(S.backup).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + '.' : 'Never saved.'} Your log lives only on this phone, so keep a copy in Files, Drive or a chat with yourself.</p><button class="btn" data-do="backup">Save backup</button><button class="btn quiet" data-do="restore">Restore backup</button></section>
  <section><h2>Your foods</h2>${S.foods.length ? '<div>' + S.foods.map(f => `<button class="row" data-editfood="${esc(f.i)}"><span>${esc(f.n)}<small>${esc(f.u[0][0])}</small></span><b>${fmt(f.k)}</b></button>`).join('') + '</div>' : '<p class="soft">Foods you create or change show up here.</p>'}<button class="btn quiet" data-do="newfood">Create a food</button></section>
  <section><h2>Where the numbers come from</h2><p class="soft">Basic foods use the USDA nutrient database. Filipino dishes are estimates worked out from typical recipes. Packaged foods and Jollibee use published labels; Jollibee figures are from its US menu, so Philippine servings may differ. If a label in your hand says something else, trust the label.</p></section>
  <section><h2>Start over</h2><button class="btn risk" data-do="wipe">Delete everything on this phone</button></section></div>`;
}

/* ---------- render ---------- */
function render() {
  const v = $('#view'), nav = $('#tabs');
  nav.hidden = !S.profile;
  if (!S.profile) { v.innerHTML = !standalone && !skipInstall ? viewInstall() : viewSetup(); return; }
  v.innerHTML = tab === 'settings' ? viewSettings() : viewToday();
  nav.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
function go(t) { tab = t; render(); scrollTo(0, 0); }

let toastT;
function toast(msg, label, fn) {
  const t = $('#toast'); clearTimeout(toastT);
  const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body; host.append(t); // stay above open sheets
  t.innerHTML = `<div><span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}</div>`;
  if (label) $('button', t).onclick = () => { t.innerHTML = ''; fn(); };
  toastT = setTimeout(() => { t.innerHTML = ''; }, label ? 7000 : 4000);
}
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d && d.id === 'sheet') { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close(); } });
  d.addEventListener('close', () => { const t = $('#toast'); if (d.contains(t)) document.body.append(t); });
});
function sheet(html, label) { const d = $('#sheet'), t = $('#toast'); if (d.contains(t)) document.body.append(t); d.innerHTML = html; d.setAttribute('aria-label', label); if (!d.open) d.showModal(); d.scrollTop = 0; return d; }

/* ---------- add food ---------- */
let addMeal = 0;
const guessMeal = () => { const h = new Date().getHours(); return h < 4 ? 3 : h < 10.5 ? 0 : h < 15 ? 1 : h < 18 ? 3 : h < 22 ? 2 : 3; };
const foodRow = f => { const u = f.u[0], k = f.k * u[1] / 100; return `<button class="row" data-food="${esc(f.i)}"><span>${esc(f.n)}<small>1 ${esc(u[0].replace(/^(1|100 g)$/, '$1')).replace(/^100 g$/, '100 g')}${f.s === 'r' ? ', estimate' : ''}</small></span><b>${fmt(k)}</b></button>`.replace('<small>1 100 g', '<small>100 g').replace(/<small>1 (\d)/, '<small>$1').replace(/<small>1 (half|third|quarter) /, '<small>$1 '); };
function openSearch(meal) {
  addMeal = meal; const d = $('#search');
  d.innerHTML = `<div class="bar"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Search food" aria-label="Search food"><button class="link" data-do="closesearch">Close</button></div><div class="res"></div>`;
  d.showModal(); results(''); $('#q').focus();
  $('#q').oninput = e => results(e.target.value);
}
function results(q) {
  const box = $('#search .res'); let h = '';
  if (!q.trim()) {
    const rec = S.recent.map(food).filter(Boolean).slice(0, 12), starters = ['rice', 'chickenadobo', 'porksinigang', 'friedegg', 'pandesal', 'nes3in1', 'luckyme', 'cjthigh', 'mango', 'banana'].map(food);
    h = `<h2>${rec.length ? 'Recent' : 'Common foods'}</h2>` + (rec.length ? rec : starters).map(foodRow).join('');
  } else {
    const { main, more } = find(q);
    h = main.map(foodRow).join('') + (more.length ? `<h2>${main.length ? 'More from the USDA list' : 'From the USDA list'}</h2>` + more.map(foodRow).join('') : '');
    if (!h) h = `<p style="margin-top:1.25rem">No match for “${esc(q.trim())}”. Try another spelling, or create it using the label.</p>`;
  }
  box.innerHTML = h + `<button class="btn quiet" style="margin-top:1.25rem" data-do="newfood">Create a food</button>`; box.scrollTop = 0;
}
function openFood(f, entry) {
  const units = f.u.map(u => ({ n: u[0], g: u[1] })); if (!f.x) units.push({ n: 'grams', g: 1, gram: true });
  let ui = 0, q = 1;
  if (entry) { ui = entry.gram ? units.length - 1 : Math.max(0, units.findIndex(u => u.n === entry.unit)); q = entry.q; }
  const src = f.s === 'r' ? 'Estimate from a typical recipe.' : f.s === 'l' ? 'From the published label or menu.' : f.s === 'c' ? 'Your own food.' : 'From the USDA database.';
  const meal = entry ? entry.m : addMeal;
  const d = sheet(`<form class="stack" id="ff" novalidate><div><h1 style="font-size:1.5rem">${esc(f.n)}</h1><p class="soft small">${src} ${f.n === 'Water' ? '' : `<button type="button" class="link" data-tweak>${f.s === 'c' ? 'Edit it' : 'Change the numbers'}</button>`}</p></div>
  <div><div class="big"><b id="fk"></b><span>calories</span></div><p class="soft small" id="fm"></p></div>
  <div class="field"><label for="fu">Portion</label><select id="fu">${units.map((u, i) => `<option value="${i}" ${i === ui ? 'selected' : ''}>${esc(u.n)}${u.gram || f.x || /\d ?g$/.test(u.n) ? '' : ` (${+u.g} g)`}</option>`).join('')}</select></div>
  <div class="field"><label for="fq">How many</label><div class="step"><button type="button" data-d="-1" aria-label="Less">−</button><input id="fq" inputmode="decimal" autocomplete="off"><button type="button" data-d="1" aria-label="More">+</button></div></div>
  <div class="field"><label for="fmeal">Meal</label><select id="fmeal">${MEALS.map((m, i) => `<option value="${i}" ${i === meal ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
  <p class="err" role="alert" hidden></p>
  <button class="btn">${entry ? 'Save changes' : 'Add food'}</button>${entry ? '<button type="button" class="link" data-remove style="text-align:center">Remove from log</button>' : ''}</form>`, f.n);
  const inp = $('#fq', d), sel = $('#fu', d);
  const calc = () => { const u = units[+sel.value], n = num(inp.value), s = (n > 0 ? n : 0) * u.g / 100; $('#fk', d).textContent = fmt(f.k * s); $('#fm', d).textContent = `Protein ${fmt(f.p * s)} g, carbs ${fmt(f.c * s)} g, fat ${fmt(f.f * s)} g`; return { u, n, s }; };
  inp.value = +q.toFixed(2); calc();
  inp.oninput = calc; inp.onfocus = () => inp.select();
  let was = units[ui];
  sel.onchange = () => { const u = units[+sel.value], n = num(inp.value) || 1; if (u.gram && !was.gram) inp.value = Math.round(n * was.g); else if (!u.gram && was.gram) inp.value = Math.max(.25, Math.round(n / u.g * 4) / 4); was = u; calc(); };
  d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const st = units[+sel.value].gram ? 10 : .5, n = num(inp.value) || 0; inp.value = +Math.max(st, (Math.round(n / st) + +b.dataset.d) * st).toFixed(2); calc(); });
  const tw = $('[data-tweak]', d); if (tw) tw.onclick = () => openCreate(f, entry);
  const rm = $('[data-remove]', d); if (rm) rm.onclick = () => { const k = day, list = S.log[k], at = list.indexOf(entry); list.splice(at, 1); save(); d.close(); render(); toast(`${f.n} removed`, 'Undo', () => { (S.log[k] = S.log[k] || []).splice(at, 0, entry); save(); render(); }); };
  $('#ff', d).onsubmit = e => {
    e.preventDefault(); const { u, n, s } = calc(), er = $('.err', d);
    if (!(n > 0) || n * u.g > 5000 && !f.x || n > 5000) { er.textContent = 'Enter an amount above 0 that fits one meal.'; er.hidden = false; inp.focus(); return; }
    const r1 = x => Math.round(x * 10) / 10;
    const data = { fid: f.i, n: f.n, unit: u.n, gram: !!u.gram, q: n, m: +$('#fmeal', d).value, k: Math.round(f.k * s), p: r1(f.p * s), c: r1(f.c * s), f: r1(f.f * s), src: byId.has(f.i) ? undefined : strip(f) };
    if (entry) Object.assign(entry, data); else { (S.log[day] = S.log[day] || []).push({ id: uid(), ...data }); }
    remember(f.i); stamp(day); if (!save()) return;
    d.close(); render();
    if (!entry) { toast(`Added ${data.k} calories to ${MEALS[data.m].toLowerCase()}`); const qi = $('#q'); if ($('#search').open && qi) { qi.value = ''; results(''); } }
  };
}
function remember(id) { S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 30); }
function stamp(k) { if (k === today() || !S.plan[k]) { const { burn, target } = plan(S.profile); S.plan[k] = { burn, target }; } }

function openCreate(base, entry) {
  const own = base && S.foods.find(f => f.i === base.i), u = base ? base.u[0] : null, s = u ? u[1] / 100 : 1, r = x => base ? Math.round(x * s * 10) / 10 : '';
  const d = sheet(`<form class="stack" id="cf" novalidate><div><h1 style="font-size:1.5rem">${own ? 'Edit food' : base ? 'Make it match yours' : 'Create a food'}</h1>${base && !own ? '<p class="soft small">Your version replaces the original in search. Days already logged don’t change.</p>' : ''}</div>
  <div class="field"><label for="cn">Name</label><input id="cn" maxlength="60" autocomplete="off" value="${base ? esc(base.n) : ''}"></div>
  <div class="field"><label for="cu">One serving is</label><input id="cu" maxlength="40" autocomplete="off" placeholder="1 pack, 1 bowl, 2 pieces" value="${u ? esc(u[0]) + (base.x || /\d ?g$/.test(u[0]) ? '' : ` (${u[1]} g)`) : ''}"></div>
  <div class="two"><div class="field"><label for="ck">Calories</label><input id="ck" inputmode="decimal" autocomplete="off" value="${base ? Math.round(base.k * s) : ''}"></div><div class="field"><label for="cp">Protein, g</label><input id="cp" inputmode="decimal" autocomplete="off" placeholder="optional" value="${r(base && base.p)}"></div>
  <div class="field"><label for="cc">Carbs, g</label><input id="cc" inputmode="decimal" autocomplete="off" placeholder="optional" value="${r(base && base.c)}"></div><div class="field"><label for="cx">Fat, g</label><input id="cx" inputmode="decimal" autocomplete="off" placeholder="optional" value="${r(base && base.f)}"></div></div>
  <p class="err" role="alert" hidden></p><button class="btn">Save food</button>${own ? '<button type="button" class="link" data-del style="text-align:center">Delete this food</button>' : ''}</form>`, 'Food details');
  const er = $('.err', d), g = id => $('#' + id, d).value.trim(), bad = m => { er.textContent = m; er.hidden = false; };
  $('#cf', d).onsubmit = e => {
    e.preventDefault(); const k = num(g('ck')), mac = ['cp', 'cc', 'cx'].map(i => g(i) ? num(g(i)) : 0);
    if (!g('cn')) return bad('Give the food a name.');
    if (!(k >= 0 && k <= 5000)) return bad('Enter calories from 0 to 5,000.');
    if (mac.some(x => !(x >= 0 && x <= 1000))) return bad('Protein, carbs and fat need to be numbers.');
    const f = { i: own ? own.i : 'c' + uid(), n: g('cn'), s: 'c', k, p: mac[0], c: mac[1], f: mac[2], u: [[g('cu') || 'serving', 100]], x: 1, from: own ? own.from : base ? base.i : undefined };
    if (!own && base) S.foods = S.foods.filter(x => x.from !== base.i);
    if (own) S.foods[S.foods.indexOf(own)] = f; else S.foods.push(f);
    if (base && !own) S.recent = S.recent.map(x => x === base.i ? f.i : x);
    if (!save()) return; render();
    if ($('#search').open) { results($('#q').value); openFood(f); } else { d.close(); toast(`${f.n} saved${entry ? '. Add it again to use the new numbers' : ''}`); }
  };
  const del = $('[data-del]', d); if (del) del.onclick = () => { const at = S.foods.indexOf(own); S.foods.splice(at, 1); save(); d.close(); render(); if ($('#search').open) results($('#q').value); toast(`${own.n} deleted`, 'Undo', () => { S.foods.splice(at, 0, own); save(); render(); if ($('#search').open) results($('#q').value); }); };
}

/* ---------- backup ---------- */
async function backup() {
  const name = `sabay-backup-${today()}.txt`, text = JSON.stringify({ app: 'sabay', saved: new Date().toISOString(), data: { ...S, backup: Date.now() } });
  const file = new File([text], name, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file], title: name }); }
    catch (e) { if (e.name === 'AbortError') return; download(file); }
  } else download(file);
  S.backup = Date.now(); save(); render(); toast('Backup saved');
}
function download(file) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); }
function cleanBackup(raw) { // only accept fields in the shape the app writes
  const o = JSON.parse(raw); if (!o || o.app !== 'sabay' || !o.data || o.data.v !== 1) throw 0;
  const d = o.data, n = blank(), N = x => { if (typeof x !== 'number' || !isFinite(x) || x < 0) throw 0; return x; }, T = x => { if (typeof x !== 'string') throw 0; return x.slice(0, 120); };
  const F = f => ({ i: T(f.i), n: T(f.n), s: ['c', 'r', 'l', 'u'].includes(f.s) ? f.s : 'c', k: N(f.k), p: N(f.p), c: N(f.c), f: N(f.f), u: f.u.map(u => [T(u[0]), N(u[1])]), x: f.x ? 1 : undefined, from: f.from ? T(f.from) : undefined });
  if (d.profile) { const p = d.profile; if (!ACT[p.act] || !GOAL[p.goal] || !FLOOR[p.sex]) throw 0; n.profile = { sex: p.sex, born: N(p.born), kg: N(p.kg), cm: N(p.cm), unit: p.unit === 'ft' ? 'ft' : 'cm', act: p.act, goal: p.goal }; }
  for (const [k, list] of Object.entries(d.log)) { if (!/^\d{4}-\d\d-\d\d$/.test(k)) throw 0; n.log[k] = list.map(e => ({ id: /^\w+$/.test(e.id) ? e.id : uid(), fid: T(e.fid), n: T(e.n), unit: T(e.unit), gram: !!e.gram, q: N(e.q), m: [0, 1, 2, 3].includes(e.m) ? e.m : 3, k: N(e.k), p: N(e.p), c: N(e.c), f: N(e.f), src: e.src ? F(e.src) : undefined })); }
  for (const [k, p] of Object.entries(d.plan || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.plan[k] = { burn: N(p.burn), target: N(p.target) };
  n.foods = (d.foods || []).map(F); n.recent = (d.recent || []).map(T); n.backup = d.backup || null;
  return n;
}
function restore() {
  const i = document.createElement('input'); i.type = 'file';
  i.onchange = async () => {
    const file = i.files[0]; if (!file) return; let n;
    try { n = cleanBackup(await file.text()); } catch (e) { toast('That isn’t a Sabay backup. Choose a file named sabay-backup.'); return; }
    const days = Object.values(n.log).filter(l => l.length).length, now = Object.values(S.log).filter(l => l.length).length;
    const use = () => { const old = S; S = n; if (!save()) { S = old; return; } skipInstall = true; $('#sheet').close(); day = today(); go('today'); toast('Backup restored'); };
    if (!now) return use();
    const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">Replace what’s on this phone?</h1><p>The backup has ${days} logged ${days === 1 ? 'day' : 'days'}. It will replace the ${now} on this phone.</p><button class="btn" id="yes">Replace with backup</button><button class="btn quiet" id="no">Keep current log</button></div>`, 'Restore backup');
    $('#yes', d).onclick = use; $('#no', d).onclick = () => d.close();
  };
  i.click();
}

/* ---------- taps ---------- */
const DO = {
  backup, restore,
  skip() { skipInstall = true; render(); scrollTo(0, 0); },
  async install() { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice; installEvent = null; render(); },
  closesearch() { $('#search').close(); },
  newfood() { openCreate(null); },
  profile() { sheet(`<h1 style="font-size:1.5rem;margin-bottom:1.25rem">Your details</h1>${profileForm(S.profile, false)}`, 'Your details'); },
  wipe() {
    const d = sheet('<div class="stack"><h1 style="font-size:1.5rem">Delete everything?</h1><p>Your log, foods and details will be erased from this phone. Only a backup can bring them back.</p><button class="btn risk" id="yes">Delete everything</button><button class="btn" id="no">Keep my log</button></div>', 'Delete everything');
    $('#yes', d).onclick = () => { S = blank(); save(); skipInstall = true; d.close(); go('today'); }; $('#no', d).onclick = () => d.close();
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if (t.do) DO[t.do]();
  else if (t.tab) { if (t.tab === 'today') day = today(); go(t.tab); }
  else if (b.id === 'add') { if (tab !== 'today') { day = today(); go('today'); } openSearch(day === today() ? guessMeal() : 0); }
  else if (t.day) { day = t.day; render(); }
  else if (t.addto) openSearch(+t.addto);
  else if (t.food) openFood(food(t.food));
  else if (t.editfood) openCreate(food(t.editfood));
  else if (t.entry) { const en = entries(day).find(x => x.id === t.entry); if (en) openFood(entryFood(en), en); }
  else if (t.repeat) {
    const m = +t.repeat, k = day, src = entries(shift(k, -1)).filter(x => x.m === m), ids = [];
    S.log[k] = [...entries(k), ...src.map(x => { const n = { ...x, id: uid() }; ids.push(n.id); return n; })]; stamp(k); save(); render();
    toast(`${MEALS[m]} copied`, 'Undo', () => { S.log[k] = S.log[k].filter(x => !ids.includes(x.id)); save(); render(); });
  }
  else if (t.unit) { const f = b.closest('form'), ft = t.unit === 'ft'; $('#hcm', f).hidden = ft; $('#hft', f).hidden = !ft; $(ft ? '#ft' : '#cm', f).focus(); }
});
// A logged food keeps the numbers it was logged with, even if the food was edited later.
function entryFood(en) { return en.src || byId.get(en.fid) || { i: en.fid, n: en.n, s: 'c', k: en.k / en.q, p: en.p / en.q, c: en.c / en.q, f: en.f / en.q, u: [[en.unit, 100]], x: 1 }; }
document.addEventListener('submit', e => {
  if (e.target.id !== 'pf') return; e.preventDefault();
  const p = readProfile(e.target), er = $('.err', e.target);
  if (typeof p === 'string') { er.textContent = p; er.hidden = false; er.scrollIntoView({ block: 'center' }); return; }
  const first = !S.profile; S.profile = p; if (S.log[today()]) stamp(today());
  if (!save()) return; $('#sheet').close();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  first ? go('today') : render();
  const pl = plan(p); toast(pl.why || `Your target is ${fmt(pl.target)} calories a day`);
});
document.addEventListener('input', e => { const f = e.target.closest('form'), er = f && $('.err', f); if (er) er.hidden = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; const n = today(); if (n !== lastToday) { if (day === lastToday) day = n; lastToday = n; if (!document.querySelector('dialog[open]')) render(); } });

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const ready = w => toast('A new version is ready', 'Update', () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('update'); });
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); });
  }).catch(() => {});
}
