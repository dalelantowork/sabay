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
const blank = () => ({ v: 1, profile: null, log: {}, plan: {}, foods: [], recent: [], backup: null, started: today(), goal: null, weights: {}, move: null, moves: {}, picks: {}, me: {}, dishes: [], water: {}, wins: {}, menu: {}, own: [], nah: [], known: [], coins: {}, game: { start: today(), own: [], on: [] } });
let S = load(), day = today(), lastToday = today(), tab = 'today';

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const n = Object.assign(blank(), s); n.own = n.own.map(cleanOwn).filter(Boolean); useOwn(n.own); return n; } } catch (e) { /* unreadable: start clean */ }
  return blank();
}
function save() {
  BOOK = null; if (S.profile) S.profile.type = aim(); // lose, keep or gain: every screen follows this
  try { localStorage.setItem(KEY, JSON.stringify(S)); queueSync(); return true; }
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
  if (!why && age >= 18 && bmi < 18.5 && p === S.profile && !S.goal) why = 'Your weight is low for your height. You can set a goal to gain weight.';
  const g = p === S.profile ? S.goal : null;
  if (g) {
    if (g.up && age >= 18 && !g.done && !reached(g, p)) return { burn, target: burn + (g.plus || 300), why: '' };
    if (age < 18 || bmi < 18.5 || g.done || reached(g, p)) return { burn, target: burn, why: age < 18 || bmi < 18.5 ? 'Your target is set to keep your weight steady.' : '' };
    const held = Math.min(burn, Math.max(g.target, Math.min(burn, FLOOR[p.sex])));
    return { burn, target: held, why: held === FLOOR[p.sex] ? `Your target is held at ${fmt(held)}. Going lower makes it hard to eat enough nutrients.` : '' };
  }
  let target = burn - cut;
  if (cut && target < FLOOR[p.sex]) { target = Math.min(burn, FLOOR[p.sex]); why = `Your target is held at ${fmt(target)}. Going lower makes it hard to eat enough nutrients.`; }
  return { burn, target: Math.round(target / 10) * 10, why };
}
/* ---------- goal weight ---------- */
const KCAL_KG = 7700;
const goalKg = g => g.steps[g.at].kg;
const reached = (g, p) => g.up ? p.kg >= goalKg(g) - 0.05 : p.kg <= goalKg(g) + 0.05;
const ageOf = p => new Date().getFullYear() - p.born;
const bmiOf = p => p.kg / (p.cm / 100) ** 2;
const autoBurn = p => Math.round(burnAt(p, p.kg) / 10) * 10;
const burnAt = (p, kg) => (10 * kg + 6.25 * p.cm - 5 * (new Date().getFullYear() - p.born) + (p.sex === 'm' ? 5 : -161)) * ACT[p.act][0];
const lowestKg = p => Math.ceil(18.5 * (p.cm / 100) ** 2 * 2) / 2;
const highestKg = p => Math.floor(24.9 * (p.cm / 100) ** 2 * 2) / 2;
const GAIN = [150, 500]; // extra calories a day when gaining
const longDate = k => dparse(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
// Weight day by day. You burn less as you get lighter, and exercise builds up over the first weeks.
function track(p, from, to, eat, mv) {
  if (to > from) { const plus = eat - autoBurn(p); if (plus < 20) return null; const n = Math.ceil((to - from) * KCAL_KG / plus); return Array.from({ length: n + 1 }, (_, i) => Math.min(to, from + i * plus / KCAL_KG)); }
  const out = [from]; let kg = from, d = 0; const off = mv && mv.start ? Math.max(0, daysBetween(mv.start, today())) + (mv.later || 0) : 0;
  while (kg > to + 0.001) {
    const cut = burnAt(p, kg) + moveRate(mv, kg, Math.floor((d + off) / 7)) - eat;
    if ((cut < 20 && d > 28) || d >= 1460) return null;
    kg -= Math.max(0, cut) / KCAL_KG; out.push(kg); d++;
  }
  return out;
}
const daysTo = (...a) => { const t = track(...a); return t ? t.length - 1 : Infinity; };
function solve(p, from, to, want, mv) {
  if (to > from) {
    const plus = Math.max(GAIN[0], Math.min(GAIN[1], Math.ceil((to - from) * KCAL_KG / want / 10) * 10)), eat = autoBurn(p) + plus, path = track(p, from, to, eat), days = path.length - 1;
    return { eat, plus, days, ok: days <= want + 1, T: (mv && mv.T) || 0, add: 0, path };
  }
  const burn = burnAt(p, from), floor = Math.min(FLOOR[p.sex], burn), top = from * 0.01 * KCAL_KG / 7; // never faster than 1% of body weight a week
  const on = mv && mv.style !== 'none', at = T => on ? { ...mv, T: Math.min(60, T), add: Math.max(0, T - 60) } : null; // up to 15 minutes of extra walking on top of 60
  const leastFor = T => { const total = burn + moveRate(at(T), from, 9); return Math.ceil(Math.min(burn, Math.max(floor, total - top)) / 10) * 10; };
  let T = on ? 30 : 0, least = leastFor(T);
  if (on) while (T < 75 && daysTo(p, from, to, least, at(T)) > want && leastFor(T + 5) <= Math.ceil(floor / 10) * 10) { T += 5; least = leastFor(T); }
  let eat = least;
  if (daysTo(p, from, to, least, at(T)) <= want) {
    let lo = least, hi = burn; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; daysTo(p, from, to, m, at(T)) <= want ? lo = m : hi = m; }
    eat = Math.max(least, Math.floor(lo / 10) * 10);
  }
  const path = track(p, from, to, eat, at(T)), days = path ? path.length - 1 : Infinity;
  return { eat, days, ok: days <= want, T: Math.min(60, T), add: Math.max(0, T - 60), path, byPace: least > Math.ceil(floor / 10) * 10 };
}
function averageKg() { // average of the last 7 days, so one heavy morning doesn't matter
  const w = Object.entries(S.weights).filter(([k]) => k > shift(today(), -7) && k <= today()).map(x => x[1]);
  return w.length ? Math.round(w.reduce((a, b) => a + b) / w.length * 10) / 10 : S.profile.kg;
}
function replan() { // same date if possible, using current details
  const g = S.goal, p = S.profile; if (!g || g.done || reached(g, p)) return;
  const x = solve(p, p.kg, goalKg(g), g.due ? Math.max(7, Math.round((dparse(g.due) - dparse(today())) / 864e5)) : Math.round(g.steps[g.at].mo * 30.4), S.move);
  if (g.up) g.plus = x.plus; else if (S.move) { S.move.T = x.T; S.move.add = x.add; }
  g.target = x.eat; g.due = Number.isFinite(x.days) ? (x.ok ? g.due : shift(today(), x.days)) : null;
}
// Best guess of today's weight: the last weigh-in, moved by the food and exercise logged since then.
function nowKg() {
  const last = Object.keys(S.weights).filter(k => k <= today()).sort().pop(); if (!last) return S.profile.kg;
  let kg = S.profile.kg;
  for (let k = last; k < today(); k = shift(k, 1)) { const pl = S.plan[k] || plan(S.profile), ate = total(entries(k)); kg -= (pl.burn + moved(k) - (ate >= pl.target * .6 ? ate : allow(k))) / KCAL_KG; }
  return Math.max(S.profile.kg - 6, Math.min(S.profile.kg + 6, kg));
}
const ahead = g => g.up ? Math.min(goalKg(g) - .01, nowKg()) : Math.max(goalKg(g) + .01, nowKg());
const span = d => d < 45 ? `${Math.max(1, Math.round(d / 7))} weeks` : `${+(Math.round(d / 30.4 * 2) / 2).toFixed(1)} months`;

function goalCard(short) {
  const g = S.goal, p = S.profile;
  if (!g) return new Date().getFullYear() - p.born < 18 ? '' : '<div class="note"><p><strong>Have a goal weight?</strong> Lose or gain, you’ll get a daily target and a date to aim for.</p><div class="acts"><button class="link" data-do="goal">Set a goal</button></div></div>';
  const next = g.steps[g.at + 1];
  if (short && g.done) return '';
  if (g.done) return `<section class="goal"><p><strong>Staying at ${p.kg} kg.</strong> <span class="soft">Your target now keeps you steady.</span></p><div class="acts"><button class="link" data-do="weigh">Log weight</button><button class="link" data-do="goal">New goal</button></div></section>`;
  if (reached(g, p)) return `<section class="goal"><h2>You reached ${goalKg(g)} kg!</h2><p class="soft">That took real consistency. Your target is on maintenance until you choose what’s next.</p><div class="acts">${next ? `<button class="link" data-do="nextgoal">Start the ${next.kg} kg goal</button>` : ''}<button class="link" data-do="stay">Stay at this weight</button></div></section>`;
  const to = goalKg(g), pct = Math.max(0, Math.min(1, (g.from - p.kg) / (g.from - to))), eat = plan(p).target, kg0 = ahead(g), path = track(p, kg0, to, eat, S.move), f = followed();
  const real = !g.up && f !== null && f < .8 ? daysTo(p, kg0, to, eat, { ...S.move, f }) : null;
  return `<section class="goal"><header><h2>${to} kg</h2><span class="soft">${+Math.abs(p.kg - to).toFixed(1)} kg to ${g.up ? 'gain' : 'go'}</span></header>
  <div class="track" role="img" aria-label="${Math.round(pct * 100)}% of the way"><i style="width:${pct * 100}%"></i></div><div class="ends soft small"><span>${g.from} kg on ${longDate(g.start)}</span><span>${to} kg</span></div>
  <p>${path ? `${S.move && !g.up ? 'Keep up the food and exercise' : 'Eat around your target'} and you’ll get there about <strong>${longDate(shift(today(), path.length - 1))}</strong>.` : 'Your target and daily burn are too close to set a date. Adding exercise will help.'}${next ? ` <span class="soft">Then ${next.kg} kg.</span>` : ''}</p>
  ${real !== null ? `<p class="soft">With the exercise you did in the last 7 days, it’s closer to ${Number.isFinite(real) ? longDate(shift(today(), real)) : 'much later'}.</p>` : ''}
  <button class="btn" data-do="weigh">Log weight</button></section>${onDate()}
`;
}
function readGoal(f) {
  const p = S.profile, low = lowestKg(p), v = id => num($('#' + id, f).value), kg = v('g1'), mo = v('t1'), two = $('#g2', f).value.trim(), kg2 = v('g2'), mo2 = v('t2');
  if (new Date().getFullYear() - p.born < 18) return { err: 'Goal weights are for adults. Talk to a doctor about weight goals under 18.' };
  if (isNaN(kg) || isNaN(mo)) return { wait: 'Enter a goal weight and a time to see your plan.' };
  if (kg < low) return { err: `${kg} kg is below the healthy range for your height. The lowest goal here is ${low} kg.` };
  if (kg >= p.kg) return { err: `Enter a goal below your current ${p.kg} kg, or choose to stay at this weight.` };
  if (!(mo >= .5 && mo <= 36)) return { err: 'Enter a time from 0.5 to 36 months.' };
  const steps = [{ kg, mo }];
  if (two) {
    if (isNaN(kg2) || kg2 >= kg) return { err: `Make the second goal lower than ${kg} kg.` };
    if (kg2 < low) return { err: `${kg2} kg is below the healthy range for your height. The lowest goal here is ${low} kg.` };
    if (isNaN(mo2)) return { wait: 'Enter a time for the second goal too.' };
    if (!(mo2 >= .5 && mo2 <= 36)) return { err: 'Enter a time from 0.5 to 36 months.' };
    steps.push({ kg: kg2, mo: mo2 });
  }
  return { steps };
}
function readGain(f) {
  const p = S.profile, top = highestKg(p), kg = num($('#g1', f).value), mo = num($('#t1', f).value);
  if (ageOf(p) < 18) return { err: 'Goal weights are for adults. Under 18, talk to a doctor about gaining weight.' };
  if (isNaN(kg) || isNaN(mo)) return { wait: 'Enter a goal weight and a time to see your plan.' };
  if (kg <= p.kg) return { err: `Enter a goal above your current ${p.kg} kg.` };
  if (kg > top) return { err: `${kg} kg is above the healthy range for your height. The highest goal here is ${top} kg.` };
  if (!(mo >= .5 && mo <= 36)) return { err: 'Enter a time from 0.5 to 36 months.' };
  return { steps: [{ kg, mo }] };
}
function gainText(p, step, mv) {
  const want = Math.round(step.mo * 30.4), x = solve(p, p.kg, step.kg, want, mv), end = longDate(shift(today(), x.days)), week = x.plus * 7 / KCAL_KG;
  return { x, h: `<h2>${p.kg} to ${step.kg} kg</h2><p class="eat">${ic('tools-kitchen-2')}<b>${fmt(x.eat)}</b> calories a day</p><p>That’s the ${fmt(autoBurn(p))} your body burns, plus <strong>${fmt(x.plus)} extra</strong> to gain.</p>
  ${x.ok ? '' : `<p>${span(want)} is faster than a healthy pace, so this uses the most the app allows, ${GAIN[1]} extra a day.</p>`}<p>You’d reach ${step.kg} kg by about <strong>${end}</strong>, gaining about ${week.toFixed(2)} kg a week.</p>
  <p class="soft small">${mv.style === 'none' ? 'Strength exercise helps more of the gain be muscle.' : 'When you exercise, the calories you burn are added to what you can eat, so you still gain.'}</p>${bmiOf(p) < 18.5 ? '<p class="soft small">If you lost weight without trying, or can’t gain even when you eat more, see a doctor.</p>' : ''}` };
}
function planText(p, from, step, start, first, mv) {
  const want = Math.round(step.mo * 30.4), x = solve(p, from, step.kg, want, mv), hit = longDate(shift(start, want)), real = Number.isFinite(x.days), on = mv.style !== 'none';
  let h = `<h2>${from} to ${step.kg} kg</h2><p class="eat">${ic('tools-kitchen-2')}<b>${fmt(x.eat)}</b> calories a day</p>${on ? `<p class="eat">${ic(STYLES[mv.style][2])}<b>${x.T + x.add}</b> minutes of exercise, 6 days a week</p>` : ''}`;
  if (on && first && !(S.move && daysBetween(S.move.start, today()) > 20)) h += `<p class="soft small">Starts at about ${weekMin(x.T, 0)} minutes and builds up over 4 weeks.</p>`;
  if (x.ok) h += `<p>You’d reach ${step.kg} kg by <strong>${longDate(shift(start, x.days))}</strong>, losing about ${((from - step.kg) / x.days * 7).toFixed(2)} kg a week.</p>`;
  else {
    h += `<p>${span(want)} is too fast ${on ? 'to do safely, even with exercise' : 'on food alone'}. ${x.byPace ? 'It would mean losing more than 1% of your weight a week.' : `It would mean eating less than ${fmt(x.eat)} a day, which is too low without a doctor’s guidance.`}</p>`;
    h += real ? `<p>Expect <strong>${longDate(shift(start, x.days))}</strong> instead${span(x.days) === span(want) ? '' : `, in about ${span(x.days)}`}.</p>` : '<p>Eating less won’t get you there safely by itself. Choose an exercise style above.</p>';
    if (!on && real) h += '<p>Choose an exercise style above to get there sooner.</p>';
  }
  if (first && real) {
    const rows = []; for (let d = 30; d < x.days - 7; d += 30) rows.push([d, x.path[d]]); rows.push([x.days, step.kg]);
    h += `<details><summary>See it month by month</summary><dl class="path">${rows.map(([d, kg]) => `<div><dt>${longDate(shift(start, d))}</dt><dd>${kg.toFixed(1)} kg</dd></div>`).join('')}</dl></details>`;
  }
  return { h, x, end: real ? shift(start, x.days) : null };
}
const MODES = { lose: 'Lose weight', keep: 'Stay the same', gain: 'Gain weight' }, MODESTYLES = { lose: ['low', 'mix', 'none'], keep: ['low', 'mix', 'str', 'none'], gain: ['str', 'low', 'none'] };
const modeNow = () => { const g = S.goal, p = S.profile; return g ? (g.done ? 'keep' : g.up ? 'gain' : 'lose') : bmiOf(p) < 18.5 ? 'gain' : 'lose'; };
function openGoal() {
  const p = S.profile, g = S.goal, a = g && !g.done ? g.steps[g.at] : null, b = a && g.steps[g.at + 1], left = a && g.due ? Math.max(.5, Math.round((dparse(g.due) - dparse(today())) / 864e5 / 30.4 * 2) / 2) : a ? a.mo : ''; let mode = modeNow();
  const d = sheet(`<form id="gf" class="stack" novalidate><div><h1 style="font-size:1.5rem">Your goal</h1><p class="soft small">You’re at ${p.kg} kg now.</p></div>
  <fieldset><legend>What do you want to do?</legend><div class="pick three">${Object.entries(MODES).map(([k, n]) => `<label><input type="radio" name="mode" value="${k}" ${k === mode ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>
  <div class="stack" id="gw"><div class="two"><div class="field"><label for="g1">Goal weight, kg</label><input id="g1" inputmode="decimal" autocomplete="off" value="${a ? a.kg : ''}"></div><div class="field"><label for="t1">Time, in months</label><input id="t1" inputmode="decimal" autocomplete="off" value="${left}"></div></div>
  <div class="two" id="g2w"><div class="field"><label for="g2">Next goal, kg</label><input id="g2" inputmode="decimal" autocomplete="off" placeholder="optional" value="${b ? b.kg : ''}"></div><div class="field"><label for="t2">Time, in months</label><input id="t2" inputmode="decimal" autocomplete="off" placeholder="optional" value="${b ? b.mo : ''}"></div></div></div>
  <fieldset><legend>Exercise</legend><div class="pick" id="gs"></div></fieldset>
  <div id="gp" class="planbox" aria-live="polite"></div>
  <button class="btn">Use this plan</button></form>`, 'Your goal');
  const f = $('#gf', d), box = $('#gp', d), btn = $('.btn', d); let ready = null;
  const setup = () => {
    $('#gw', d).hidden = mode === 'keep'; $('#g2w', d).hidden = mode !== 'lose'; const list = MODESTYLES[mode], had = S.move ? S.move.style : g && g.done ? 'none' : '', on = list.includes(had) ? had : list[0];
    $('#gs', d).innerHTML = list.map(k => { const x = STYLES[k]; return `<label><input type="radio" name="style" value="${k}" ${k === on ? 'checked' : ''}>${ic(x[2])}<span>${k === 'none' && mode !== 'lose' ? 'I’ll choose myself' : x[0]}<small>${k === 'none' && mode !== 'lose' ? 'No fixed plan. Any exercise, any day' : x[1]}</small></span></label>`; }).join('');
  };
  const calc = () => {
    if (f.elements.mode.value !== mode) { mode = f.elements.mode.value; setup(); }
    ready = null; const style = f.elements.style.value;
    if (mode === 'keep') { const e = plan({ ...p, goal: 'keep' }); btn.disabled = false; ready = { keep: true, mv: { style, T: 30, add: 0 } }; box.innerHTML = `<h2>Stay at ${p.kg} kg</h2><p class="eat">${ic('tools-kitchen-2')}<b>${fmt(e.burn)}</b> calories a day</p><p>That’s what your body burns by itself. Exercise is a bonus: whatever you burn is added to what you can eat that day.</p>`; return; }
    const r = mode === 'gain' ? readGain(f) : readGoal(f); btn.disabled = !r.steps;
    if (!r.steps) { box.innerHTML = `<p class="${r.err ? 'warn' : 'soft'}">${r.err || r.wait}</p>`; return; }
    if (mode === 'gain') { const mv = { style, T: 30, add: 0 }, { h, x } = gainText(p, r.steps[0], mv); box.innerHTML = h; ready = { steps: r.steps, at: 0, from: p.kg, start: today(), due: shift(today(), x.ok ? Math.round(r.steps[0].mo * 30.4) : x.days), target: x.eat, up: true, plus: x.plus, mv }; return; }
    const mv = { style, start: S.move ? S.move.start : today() }, one = planText(p, p.kg, r.steps[0], today(), true, mv); let h = one.h;
    if (r.steps[1]) h += one.end ? planText(p, r.steps[0].kg, r.steps[1], one.end, false, { ...mv, later: one.x.days }).h + '<p class="soft small">The second plan is worked out again when you reach the first goal.</p>' : '';
    box.innerHTML = h; ready = { steps: r.steps, at: 0, from: p.kg, start: today(), due: one.x.ok ? shift(today(), Math.round(r.steps[0].mo * 30.4)) : one.end, target: one.x.eat, mv: { ...mv, T: one.x.T, add: one.x.add } };
  };
  setup(); f.oninput = calc; calc();
  f.onsubmit = e => { e.preventDefault(); calc(); if (!ready) return; const { mv, keep, ...goal } = ready, same = S.move && S.move.style === mv.style;
    S.goal = keep ? { steps: [{ kg: p.kg, mo: 1 }], at: 0, from: p.kg, start: today(), due: today(), target: autoBurn(p), done: true } : goal;
    S.move = mv.style === 'none' ? null : { style: mv.style, T: mv.T || 30, add: mv.add, start: same ? S.move.start : mv.start || today(), fresh: today(), pref: same ? S.move.pref : {}, swap: same ? S.move.swap : {}, week: same ? S.move.week || {} : {} };
    stamp(today()); if (!save()) return; d.close(); go('today'); toast(`Plan set. ${fmt(plan(S.profile).target)} calories a day${S.move ? `, plus exercise from ${dayGoal(today()) ? 'today' : 'tomorrow'}` : ''}`); };
}
function openWeigh() {
  const d = sheet(`<form id="wf" class="stack" novalidate><div><h1 style="font-size:1.5rem">Log your weight</h1><p class="soft small">Mornings before eating are most consistent. The app uses your 7 day average, so ups and downs are fine.</p></div>
  <div class="field"><label for="wk">Weight today, kg</label><input id="wk" inputmode="decimal" autocomplete="off" value="${S.weights[today()] || ''}"></div><p class="err" role="alert" hidden></p><button class="btn">Save weight</button></form>`, 'Log your weight');
  $('#wk', d).focus();
  $('#wf', d).onsubmit = e => {
    e.preventDefault(); const kg = num($('#wk', d).value), er = $('.err', d);
    if (!(kg >= 30 && kg <= 300)) { er.textContent = 'Enter a weight from 30 to 300 kg.'; er.hidden = false; return; }
    const g = S.goal, was = g && !g.done && reached(g, S.profile), before = steps().filter(s => s.d).length;
    S.weights[today()] = Math.round(kg * 10) / 10; S.profile.kg = averageKg(); stamp(today()); if (!save()) return; d.close(); render();
    if (g && !g.done && !was && reached(g, S.profile)) { scrollTo(0, 0); confetti(); toast(`🎉 You reached ${goalKg(g)} kg!`); } else if (steps().filter(s => s.d).length > before) { const m = steps().filter(s => s.d).pop(); confetti(); toast(`Milestone! You reached ${m.kg} kg`); } else toast(`Saved. Your average is ${S.profile.kg} kg`);
  };
}
function confetti(host = document.body) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 70; i++) { const b = document.createElement('i'); b.style.cssText = `left:${Math.random() * 100}%;background:${['#1F4FB4', '#FFC637', '#1D8A4C', '#8FB2FF'][i % 4]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.4}s;--x:${Math.random() * 120 - 60}px`; c.append(b); }
  host.append(c); setTimeout(() => c.remove(), 4200);
}

/* ---------- exercise and food together ---------- */
// While losing weight, each day needs some exercise. Less than that is owed the next day. More pays off what's owed, then becomes food.
// Staying or gaining: nothing is needed, so everything burned becomes food.
const losing = () => { const g = S.goal, p = S.profile; return !!(g && !g.done && !g.up && S.move && !reached(g, p) && ageOf(p) >= 18 && bmiOf(p) >= 18.5); };
const needOn = k => k < today() && S.plan[k] && S.plan[k].need !== undefined ? S.plan[k].need : losing() ? dayNeed(k) : 0;
const FAIR = '2026-12-28'; // days before this feature existed are never owed
const OFF = '2026-12-29'; // from this day, extra exercise covers extra food before owed days
let BOOK = null; // worked out once per screen
function book() {
  if (BOOK) return BOOK; BOOK = {}; if (!losing()) return BOOK;
  const m = S.move, from = m.fresh || (m.start > FAIR ? m.start : FAIR), cap = exKcal('walk', 90); let owe = 0, miss = 0;
  for (let k = from; k <= today(); k = shift(k, 1)) {
    const need = needOn(k), got = moved(k), ok = got >= need * .95, off = k < OFF ? 0 : Math.min(Math.max(0, total(entries(k)) - planFor(k).target), Math.max(0, got - need)), more = Math.max(off, 0, got - need - owe); // extra exercise covers today's extra food first, then what's owed
    BOOK[k] = { owe, miss, need, extra: Math.max(0, Math.min(owe, need, cap - need)), paid: Math.min(owe, Math.max(0, got - need - more)), earned: more };
    if (!ok) miss++; owe = Math.max(0, owe + need - (ok ? Math.max(got, need) : got) + more); if (owe < 5) { owe = 0; miss = 0; }
  }
  return BOOK;
}
const dayBook = k => book()[k] || { owe: 0, miss: 0, need: needOn(k), extra: 0, paid: 0, earned: Math.max(0, moved(k) - needOn(k)) };
const earned = k => dayBook(k).earned;
const allow = k => planFor(k).target + earned(k); // what you can eat that day
const ask = k => losing() || (k < today() && needOn(k)) ? dayBook(k).need + dayBook(k).extra : dayNeed(k); // what to burn that day
/* ---------- over the target while losing weight ---------- */
// An offer, never a duty: today only, nothing is carried to tomorrow, and never more than about an hour extra or 90 minutes of walking in all.
function overBy(k = today()) {
  const p = S.profile; if (!p || k !== today() || aim() !== 'lose' || ageOf(p) < 18 || bmiOf(p) < 18.5) return null;
  const by = Math.round(total(entries(k)) - planFor(k).target); if (by <= 10) return null;
  const need = Math.round(needOn(k)), got = moved(k), left = Math.max(0, by - Math.max(0, got - need)), first = Math.max(0, need - got), room = Math.max(0, exKcal('walk', 90) - got), more = Math.min(first + left, room, Math.max(first, exKcal('walk', 60))), // today's exercise and the extra, together
     set = planned(k).filter(e => !doneFor(k, e.slot)).reduce((a, e) => a + exKcal(e.x, e.min), 0);
  return { by, left, first, more, done: left <= 10, full: more < Math.min(left, exKcal('walk', 10)) || got >= Math.max(need, exKcal('walk', 60)), set: set >= more * .9, picks: burnIdeas(more) };
}
function burnIdeas(kcal) { // walking, and what you do most
  const n = {}; for (let i = 0; i < 30; i++) for (const e of doneList(shift(today(), -i))) if (EX[e.x] && !EX[e.x].off && EX[e.x].met >= 2.5 && EX[e.x].g !== 'strength') n[e.x] = (n[e.x] || 0) + 1;
  return [...new Set(['walk', ...Object.keys(n).sort((a, b) => n[b] - n[a]), 'zumba', 'march'])].slice(0, 3).map(x => ({ x, min: Math.max(5, Math.min(60, Math.ceil(kcal / exKcal(x, 100) * 100 / 5) * 5)) }));
}
function overText(o) {
  if (o.full) return 'You’ve already moved a lot today, so rest now. One day won’t undo your progress.';
  if (o.set) return `The exercise on your list ${o.more >= (o.first + o.left) * .95 ? 'covers it' : 'is enough for today'}. Tick it when you’re done.`;
  const late = new Date().getHours(), w = o.picks[0].min; return `About ${w} minutes of brisk walking ${o.more >= (o.first + o.left) * .95 ? o.first > 10 ? 'covers today’s exercise and the extra' : 'burns it off' : 'is enough for one day, so leave the rest'}. ${late >= 21 || late < 5 ? 'It’s late, so resting is fine too.' : 'It’s up to you. One day won’t undo your progress.'}`;
}
const overPicks = o => o.full || o.set ? '' : ideaRows(o.picks);
const ideaRows = l => `<div class="burnoff">${l.map(e => `<button data-burnoff="${e.x}" data-min="${e.min}">${ic(EX[e.x].i, 'chip')}<span><b>${EX[e.x].n}</b><small>${e.min} min, about ${fmt(exKcal(e.x, e.min))} calories</small></span>${ic('plus')}</button>`).join('')}</div>`;
function overCard(o) {
  if (o.done) return `<div class="note great"><p><strong>👏 You burned off the extra.</strong> You ate ${fmt(o.by)} over your target and exercised enough to cover it.</p></div>`;
  return `<div class="note lazy"><p><strong>You’re ${fmt(o.left)} calories over your target.</strong> ${overText(o)}</p>${overPicks(o)}${o.full || o.set ? '' : '<div class="acts"><button class="link" data-do="addex">Choose another exercise</button></div>'}</div>`;
}
let askedOver = null, overT = 0;
function nudgeOver() { // asks once a day, after the screen has settled
  clearTimeout(overT); overT = setTimeout(() => {
    let o; if (askedOver === null) try { askedOver = localStorage.getItem('sabay.over') || ''; } catch (e) { askedOver = ''; }
    if (askedOver === today() || document.hidden || tab !== 'today' || day !== today() || document.querySelector('dialog[open]') || $('#party') || !(o = overBy()) || o.done || o.full || o.set || o.left < 50) return;
    askedOver = today(); try { localStorage.setItem('sabay.over', askedOver); } catch (e) { /* asks again next time */ }
    const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">You’re ${fmt(o.left)} calories over your target</h1><p>${overText(o)}</p>${overPicks(o)}<button class="link" data-do="addex">Choose another exercise</button><button class="btn quiet" id="nn">Not now</button></div>`, 'Over your target'); $('#nn', d).onclick = () => d.close();
  }, 1500);
}
document.addEventListener('close', () => { if (S.profile) nudgeOver(); }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-burnoff]'); if (!b) return; if ($('#sheet').open) $('#sheet').close(); addPick(b.dataset.burnoff, +b.dataset.min); });
/* ---------- was it a good day? ---------- */
const aim = () => { const g = S.goal, p = S.profile; if (g) return g.done || reached(g, p) ? 'keep' : g.up ? 'gain' : 'lose'; const x = plan(p); return x.target < x.burn - 20 ? 'lose' : 'keep'; };
const aimOn = k => (k < today() && S.plan[k] && S.plan[k].m) || aim();
const LOW = .8;
// Under target is good when losing weight. Only a very low day doesn't count: a meal is probably missing, or it's too little to be healthy.
const enough = (t, m) => m === 'lose' ? Math.min(t * LOW, Math.max(t * .65, 1000)) : t * LOW;
function dayMark(k) { // -> { s: 'none' | 'open' | 'few' | 'good' | 'best' | 'near' | 'miss', ... }
  const es = entries(k), ate = Math.round(total(es)), can = Math.round(allow(k)), m = aimOn(k), r = ate / can, got = Math.round(moved(k)), need = Math.round(needOn(k)), now = k === today(), out = { ate, can, m, got, need };
  const low = enough(planFor(k).target, m); // food earned with exercise is optional
  const rest = !need && m === 'lose' && !!S.move && k >= S.move.start, ex = need ? got >= need * .95 : rest || doneList(k).filter(e => EX[e.x].met).reduce((a, e) => a + e.min, 0) >= 10; out.ex = ex; out.did = ex && (!rest || got > 0) ? 'You did your exercise too.' : ex ? 'It was also a planned rest day.' : '';
  if (!es.length) return { ...out, s: 'none' };
  if (now && [0, 1, 2].some(i => !es.some(e => e.m === i)) && !(m !== 'gain' && ate > can)) return { ...out, s: 'open' }; // today isn't over
  const good = m === 'lose' ? ate >= low && r <= 1.02 : m === 'gain' ? r >= .95 : r >= .9 && r <= 1.1;
  if (good) return { ...out, s: ex ? 'best' : 'good' };
  if (m === 'gain' ? r < .6 : ate < low) return { ...out, s: now ? 'open' : 'few' };
  return { ...out, s: (m === 'lose' ? r <= 1.1 : m === 'gain' ? r >= .85 : r >= .8 && r <= 1.2) ? 'near' : 'miss' };
}
const MARK = { best: ['🚀', 'Great day'], good: ['🔥', 'Good day'], near: ['🟡', 'Close'], miss: ['❌', 'Missed'], few: ['📝', 'Not enough logged'], open: ['', 'Still going'], none: ['', 'Nothing logged'] };
const isGood = s => s === 'good' || s === 'best';
function markText(x) {
  const d = Math.abs(x.ate - x.can), over = x.ate > x.can, eat = `You ate ${fmt(x.ate)} of ${fmt(x.can)} calories`;
  if (x.s === 'none') return 'No food was logged on this day.'; if (x.s === 'few') return `${eat}. That’s very low, so a meal may be missing. Add it if you forgot one.`; if (x.s === 'open') return `${eat} so far. The day isn’t finished yet.`;
  if (isGood(x.s)) return x.m === 'lose' ? over ? `${eat}, right on target.` : `${eat}, so you stayed within your target.` : x.m === 'gain' ? `${eat}, enough to gain weight.` : `${eat}, which keeps your weight steady.`;
  return `${eat}. That’s ${fmt(d)} ${over ? 'over' : 'under'} your target. ${x.s === 'near' ? 'So close!' : 'One day won’t undo your progress.'}`;
}
const planFor = k => (k !== today() && S.plan[k]) || plan(S.profile);
const entries = k => S.log[k] || [];
const total = (list, m = 'k') => list.reduce((a, e) => a + e[m], 0);
function status(k) {
  const list = entries(k), target = allow(k), eaten = total(list), up = aimOn(k) === 'gain';
  if (!list.length) return { s: 'none', eaten, target };
  const r = eaten / target;
  return { up, s: !up && r > 1 + RANGE ? 'over' : r >= 1 - (up ? .05 : RANGE) ? 'in' : 'under', eaten, target };
}

/* ---------- foods ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const wide = WIDE.map(w => ({ i: 'w' + w[0], n: w[1], k: w[2], p: w[3], c: w[4], f: w[5], u: w[6].length ? w[6] : [['100 g', 100]], s: 'u' }));
const index = f => { f._n = norm(f.n); f._w = (f._n + ' ' + norm(f.a || '') + ' ' + norm((ALIAS[f.i] || []).join(' '))).split(' '); return f; };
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
function plate(st, plus = 0) {
  const left = st.target - st.eaten;
  return `<div class="plate" role="img" aria-label="${left >= 0 ? fmt(left) + (st.up ? ' calories to go' : ' calories left') : fmt(-left) + (st.up ? ' extra calories' : ' calories over')} of ${fmt(st.target)}">
  <svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="148" fill="var(--enamel)"/>${ring(st, 135, 21, 300)}
  <circle cx="150" cy="150" r="104" fill="none" stroke="var(--well)" stroke-width="5"/></svg>
  <div class="mid"><b>${fmt(Math.abs(left))}</b><span>${left >= 0 ? st.up ? 'calories to go' : 'calories left' : st.up ? 'extra. Great job! 💪' : 'calories over'}</span>${plus ? `<span class="earn">🔥 +${fmt(plus)} ${st.up ? 'to refuel' : 'earned'}</span>` : ''}</div></div>`;
}
function verdict(k, st, pl, list) {
  const isToday = k === today(), diff = pl.burn - st.eaten;
  if (!list.length) return isToday ? '<p class="soft">Nothing logged yet. Tap + to add your first food.</p>' : '<p class="soft">Nothing logged this day.</p>';
  const up = aimOn(k) === 'gain';
  if (isToday) {
    const mk = dayMark(k); if (isGood(mk.s)) return `<div class="goodday ${mk.s}"><span aria-hidden="true">${MARK[mk.s][0]}</span><p><strong>${mk.s === 'best' ? 'Great day so far!' : 'Good day so far!'}</strong> ${markText(mk)} Finish like this to keep it.</p></div>`;
    if (st.s === 'in') return overBy(k) && !overBy(k).done ? '' : '<p><strong class="good">You’re on target today.</strong></p>';
    if (st.s === 'over') return up ? '<p><strong class="over">A bit more than planned.</strong> That’s fine while you’re gaining.</p>' : `<p><strong class="over">Over for today.</strong> ${overBy(k) ? '' : 'One day won’t undo your progress.'}</p>`;
    const gap = planFor(k).burn + Math.max(needOn(k), moved(k)) - allow(k);
    return up && gap < 0 ? `<p class="soft">Finish your calories today to gain. That’s about ${fmt(-gap)} more than you burn.</p>` : gap > 0 ? `<p class="soft">Eat up to your target${needOn(k) > moved(k) ? ' and do today’s exercise' : ''} for a deficit of about ${fmt(gap)}.</p>` : '';
  }
  const mk = dayMark(k); if (isGood(mk.s)) return `<div class="goodday ${mk.s}"><span aria-hidden="true">${MARK[mk.s][0]}</span><p><strong>${mk.s === 'best' ? 'Great day!' : 'Good day!'}</strong> ${markText(mk)} ${mk.did}</p></div>`;
  const d = Math.abs(diff) < 50 ? 'You ate about as much as you burned.' : diff > 0 ? `Deficit of about ${fmt(Math.round(diff / 10) * 10)} calories.` : `Surplus of about ${fmt(Math.round(-diff / 10) * 10)} calories.`;
  if (st.eaten < 0.6 * st.target) return '<p class="soft">This looks low. Add anything you missed.</p>';
  return `<p>${st.s === 'in' ? '<strong class="good">On target.</strong> ' : ''}${d}</p>`;
}
const dayName = k => k === today() ? 'Today' : k === shift(today(), -1) ? 'Yesterday' : dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const amount = e => e.gram ? `${fmt(e.q)} g` : `${+e.q.toFixed(2)} × ${e.unit}`;

function viewToday() {
  const base = planFor(day), pl = { ...base, burn: base.burn + moved(day) }, list = entries(day), st = status(day), end = day > shift(today(), -7) ? today() : shift(day, 3);
  let week = '';
  for (let i = 6; i >= 0; i--) {
    const k = shift(end, -i), s = status(k), mk = dayMark(k).s, win = isGood(mk);
    week += `<button data-day="${k}" class="${win ? 'lit' + (mk === 'best' ? ' best' : '') : ''}" ${k === day ? 'aria-current="date"' : ''} aria-label="${dayName(k)}, ${s.s === 'none' ? 'nothing logged' : fmt(s.eaten) + ' calories'}${win ? ', ' + MARK[mk][1].toLowerCase() : ''}"><span>${dparse(k).toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="orb">${win ? `<i class="flame" aria-hidden="true">${MARK[mk][0]}</i>` : ''}<svg viewBox="0 0 36 36" aria-hidden="true">${ring(s, 15.5, 4, 36)}<text x="18" y="22.5" text-anchor="middle">${dparse(k).getDate()}</text></svg></span></button>`;
  }
  const prev = shift(day, -1);
  const meals = MEALS.map((m, mi) => {
    const es = list.filter(e => e.m === mi), y = entries(prev).filter(e => e.m === mi);
    return `<section class="meal"><header>${ic(['sunrise', 'sun', 'moon', 'cookie'][mi])}<h2>${m}</h2>${es.length ? `<span class="soft">${fmt(total(es))}</span>` : ''}<button class="link" data-addto="${mi}" aria-label="Add to ${m}">Add</button></header>` +
      es.map(e => `<button class="row" data-entry="${e.id}"><span>${esc(e.n)}<small>${esc(amount(e))}</small></span><b>${fmt(e.k)}</b></button>`).join('') +
      mealExtras(mi, es) + (!es.length && y.length ? `<button class="link small" data-repeat="${mi}">Repeat ${day === today() ? 'yesterday’s' : 'the day before’s'} ${m.toLowerCase()} (${fmt(total(y))})</button>` : '') + '</section>';
  }).join('');
  return `<div class="cloth"><div class="weekbox"><div class="date"><button data-step="-1" aria-label="Previous day">${ic('chevron-left')}</button><h1>${dparse(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h1><button data-step="1" aria-label="Next day" ${day === today() ? 'disabled' : ''}>${ic('chevron-right')}</button><button data-tab="settings" aria-label="Settings">${ic('settings')}</button></div><div class="week">${week}</div></div>${day === today() ? questPeek() : ''}<button class="platebtn" data-do="left" aria-label="${st.eaten <= st.target ? fmt(st.target - st.eaten) + (st.up ? ' calories to go' : ' calories left') : fmt(st.eaten - st.target) + (st.up ? ' extra calories' : ' calories over')}. See how this is worked out">${plate(st, Math.round(earned(day)))}<span class="tap">Tap to see the math</span></button></div>
  <dl class="sums"><div><dt>Eaten</dt><dd>${fmt(st.eaten)}</dd></div><div><dt>Target</dt><dd>${fmt(pl.target)}</dd></div><button class="stat" data-do="burn">${burnStat(day)}</button></dl>
  ${day === today() ? questCard() + effort(day) : ''}
  <div class="verdict">${verdict(day, st, pl, list)}${list.length ? `<p class="soft small">Protein ${fmt(total(list, 'p'))} g, carbs ${fmt(total(list, 'c'))} g, fat ${fmt(total(list, 'f'))} g</p>` : ''}</div>
  ${day === today() ? questStrip() : ''}${day === today() && aim() === 'gain' && easyFood(3) ? `<div class="pad">${easyFood(3)}</div>` : ''}${moveCard(day)}${mealsHead()}${meals}${backupNote()}`;
}
function burnStat(k) {
  const a = ask(k), got = moved(k), b = dayBook(k), q = ' <span class="what" aria-hidden="true">?</span>';
  if (!losing() && !needOn(k)) return `<dt>Burned${q}</dt><dd>${fmt(got)}${got ? ' 💪' : ''}</dd>`;
  return `<dt>Burn needed${q}</dt><dd>${a ? fmt(a) : 'Rest day'}${a ? got >= a * .95 ? ' ✅' : b.extra ? ' ⚠️' : '' : ''}</dd>`;
}
const days = n => `${n} day${n === 1 ? '' : 's'}`;
function effort(k) { // praise, or a nudge about skipped exercise
  const o = overBy(k); if (o) return overCard(o);
  const b = dayBook(k), got = moved(k), a = ask(k), lose = losing();
  if (!lose) return got ? `<div class="note great"><p><strong>💪 Great job moving today!</strong> You burned ${fmt(got)} calories, so you can eat ${fmt(got)} more and still ${aim() === 'gain' ? 'gain' : 'stay on target'}.</p></div>` : '';
  const left = Math.round(b.owe + b.need - got);
  if (b.owe && left > 5) {
    const done = got >= a * .95 && got > 0;
    return `<div class="note ${done ? 'great' : 'lazy'}"><p><strong>${done ? '👏 Nice comeback!' : `${b.miss > 2 ? '🚨' : '😴'} You skipped ${b.miss > 1 ? `exercise on ${days(b.miss)}` : 'an exercise day'}.`}</strong> ${done ? `You burned ${fmt(got)} today. ${fmt(left)} calories left to catch up.` : `You owe <b>${fmt(b.owe)}</b> calories of exercise.`}</p>
    ${done ? '' : b.extra ? `<p>Today: ${fmt(b.need)} + ${fmt(b.extra)} catch-up = <b>${fmt(a)} calories</b>, about ${five(a / exKcal('walk', 100) * 100) || 10} min of brisk walking.${b.owe - b.extra > 5 ? ' The rest moves to the next days.' : ''}${got ? ` You’ve burned ${fmt(got)} so far, <b>${fmt(a - got)} to go</b>.` : ''}</p>` : '<p>Today is a rest day, so it’s a good day to catch up if you feel fresh.</p>'}
    <div class="acts">${done ? '' : '<button class="link" data-do="pick">Catch up now</button>'}<button class="link" data-do="fresh">Start fresh</button></div></div>`;
  }
  if (got && got >= b.need * .95) return `<div class="note great"><p><strong>${b.earned ? '🎉 You earned extra food!' : b.owe ? '🙌 All caught up!' : '✅ Exercise done!'}</strong> You burned ${fmt(got)} calories${b.earned ? `${b.need || b.owe ? ` and needed ${fmt(b.need + b.owe)}` : ''}, so you can eat <b>${fmt(b.earned)}</b> more today.` : '. Burn more to earn extra calories to eat.'}</p></div>`;
  return '';
}
const sumRow = (t, v, c = '') => `<div class="${c}"><dt>${t}</dt><dd>${v}</dd></div>`;
function openLeft() {
  const k = day, b = dayBook(k), pl = planFor(k), got = moved(k), ate = total(entries(k)), can = allow(k), left = can - ate, up = aimOn(k) === 'gain';
  const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">${left >= 0 ? `${fmt(left)} calories ${up ? 'to go' : 'left'}` : up ? `Goal reached, plus ${fmt(-left)} extra 💪` : `${fmt(-left)} calories over`}</h1>
  <dl class="path math">${sumRow('🎯 Your daily target', fmt(pl.target))}${sumRow(up ? '🔥 Refuel after exercise' : '🔥 Earned with exercise', '+' + fmt(b.earned), 'plusrow')}${sumRow(up ? 'Eat today' : 'You can eat', fmt(can), 'sumrow')}${sumRow('🍽️ Eaten so far', '−' + fmt(ate))}${sumRow(left >= 0 ? up ? 'To go' : 'Left' : up ? 'Extra' : 'Over', fmt(Math.abs(left)), 'sumrow')}</dl>
  ${up && k === today() ? easyFood(4) : ''}<section><h2>How exercise adds food</h2>${got || b.need || b.owe ? `<dl class="path math">${sumRow('Burned with exercise', fmt(got))}${b.need ? sumRow('Needed for your goal', '−' + fmt(b.need)) : ''}${b.earned ? b.paid ? sumRow('Paid back for skipped days', '−' + fmt(b.paid)) : '' : b.owe ? sumRow('Owed from skipped days', '−' + fmt(b.owe)) : ''}${sumRow('Earned', fmt(b.earned), 'sumrow')}</dl>` : ''}
  <p class="soft">${b.need || b.owe ? got < b.need + b.owe ? `Burn more than ${fmt(b.need + b.owe)} and every extra calorie is yours to eat. Craving something? Burn it first.` : 'Everything you burn from here is added to what you can eat today.' : 'Every calorie you burn with exercise is added to what you can eat today.'}</p></section>
  <p class="soft small">Your target is the ${fmt(pl.burn)} your body burns by itself${up ? `, plus ${fmt(pl.target - pl.burn)} to gain weight` : pl.burn > pl.target ? `, minus ${fmt(pl.burn - pl.target)} to lose weight` : ', which keeps your weight steady'}. Exercise numbers are estimates.</p>
  ${k === today() ? `<button class="btn" data-do="${up ? 'addfood' : 'addex'}">${up ? 'Add food' : 'Add an exercise'}</button><button class="link" id="ok" style="text-align:center">Close</button>` : '<button class="btn" id="ok">Got it</button>'}</div>`, 'Calories'); $('#ok', d).onclick = () => d.close();
}
// Small, filling foods for people who want to gain weight.
const EASY = [['banana', 1], ['pb', 2], ['milk', 1], ['boiledegg', 1], ['peanuts', 1], ['avocado', 1], ['cheese', 2], ['champorado', 1], ['milo', 1], ['sandwich', 1]];
function easyFood(n) {
  const go = allow(today()) - total(entries(today())); if (go < 60) return ''; const s = daysBetween('2026-01-01', today()), l = EASY.map((_, i) => EASY[(i + s) % EASY.length]).slice(0, n);
  return `<section class="hint"><h3>${ic('bulb')} Easy calories to add</h3><div class="extras">${l.map(([i, q]) => { const f = food(i), u = f.u[0]; return `<button data-easy="${i}|${q}">${ic('plus')}<span>${esc(f.n)}<small>${q} ${esc(u[0])}${q > 1 && !/s$/.test(u[0]) ? 's' : ''}, about ${fmt(f.k * u[1] * q / 100)} calories</small></span></button>`; }).join('')}</div></section>`;
}
function addEasy(i, q) {
  const f = food(i), u = f.u[0], s = q * u[1] / 100, r = v => Math.round(v * 10) / 10, k = today(), e = { id: uid(), fid: i, n: f.n, unit: u[0], gram: false, q, m: 3, k: Math.round(f.k * s), p: r(f.p * s), c: r(f.c * s), f: r(f.f * s) };
  S.log[k] = [...entries(k), e]; remember(i); stamp(k); if (!save()) return; if ($('#sheet').open) $('#sheet').close(); render(); react('eat'); toast(`${f.n} added, ${fmt(e.k)} calories`, 'Undo', () => { S.log[k] = S.log[k].filter(x => x.id !== e.id); save(); render(); });
}
function openBurn() {
  const k = day, now = k === today(), pl = planFor(k), b = dayBook(k), a = ask(k), got = moved(k), p = S.profile, lose = losing() || !!needOn(k), sg = [...planned(k), ...extras(k)].map(e => (e.slot != null && doneFor(k, e.slot)) || e).filter(e => EX[e.x].met).map(e => ({ x: e.x, min: e.min })), rest0 = 10 * p.kg + 6.25 * p.cm - 5 * ageOf(p) + (p.sex === 'm' ? 5 : -161), net = pl.burn + b.need - pl.target, exact = Math.abs(sg.reduce((t, e) => t + exKcal(e.x, e.min), 0) - b.need) < 2;
  const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">${lose ? a ? `Burn needed${now ? ' today' : ''}: ${fmt(a)}` : 'Rest day' : `Burned${now ? ' today' : ''}: ${fmt(got)}`}</h1>
  ${lose ? a ? `<p>${got >= a * .95 ? `<strong class="good">Done! You burned ${fmt(got)}.</strong>` : got ? `You’ve burned ${fmt(got)}, so <strong>${fmt(a - got)} to go</strong>.` : 'This is the exercise that keeps you on your goal date.'}</p>` : '<p>No exercise needed. Your body recovers today.</p>' : '<p>Your goal doesn’t need a set amount of exercise. Anything you burn is added to what you can eat, and it keeps you healthy.</p>'}
  ${lose && a ? `<section><h2>How we get ${fmt(a)}</h2><dl class="path math">${exact ? sg.map(e => sumRow(`${EX[e.x].n}, ${e.min} min`, fmt(exKcal(e.x, e.min)))).join('') : sumRow('Your plan for this day', fmt(b.need))}${b.extra ? sumRow('⚠️ Catch-up from skipped days', '+' + fmt(b.extra)) : ''}${sumRow('Burn needed', fmt(a), 'sumrow')}</dl>
  ${exact && sg[0] ? `<p class="soft small">${EX[sg[0].x].n}: effort ${EX[sg[0].x].met} × 3.5 × ${p.kg} kg ÷ 200 × ${sg[0].min} min = ${fmt(exKcal(sg[0].x, sg[0].min))}. Any exercise that burns the same counts.</p>` : '<p class="soft small">Any exercise counts. You choose which one.</p>'}${b.owe - b.extra > 5 ? `<p class="soft small">You owe ${fmt(b.owe)} in total. The app adds at most double a day, up to about 90 minutes of walking, so you don’t get hurt.</p>` : ''}</section>` : ''}
  <section><h2>${lose ? 'Why this amount' : 'Your whole day'}</h2><dl class="path math">${sumRow('❤️ Burned automatically', fmt(pl.burn))}${lose ? sumRow('🔥 Exercise', '+' + fmt(b.need)) : ''}${sumRow('🍽️ Food target', '−' + fmt(pl.target))}${net >= 0 ? sumRow(lose || net ? 'Your deficit for the day' : 'Difference', fmt(net), 'sumrow') : sumRow('Your surplus for the day', fmt(-net), 'sumrow')}</dl>
  <p class="soft">${net > 0 ? `About ${fmt(KCAL_KG)} calories of deficit is 1 kg, so days like this take you to your goal${S.goal && S.goal.due && !S.goal.done ? ` around ${longDate(S.goal.due)}` : ''}.` : net < 0 ? `About ${fmt(KCAL_KG)} calories of surplus is 1 kg.` : 'Eating what you burn keeps your weight steady.'}</p></section>
  <details><summary>Where the ${fmt(pl.burn)} comes from</summary><p class="soft">Your body burns this by itself: breathing, heartbeat, keeping warm and your usual activity.</p><p class="soft small" style="margin-top:.5rem">10 × ${p.kg} kg + 6.25 × ${p.cm} cm − 5 × ${ageOf(p)} years ${p.sex === 'm' ? '+ 5' : '− 161'} = ${fmt(rest0)} at rest. Times ${ACT[p.act][0]} for “${ACT[p.act][1].toLowerCase()}” = ${fmt(autoBurn(p))}.</p></details>
  ${now && !(lose && a && got >= a * .95) ? '<button class="btn" data-do="pick">Choose today’s exercise</button><button class="link" id="ok" style="text-align:center">Close</button>' : '<button class="btn" id="ok">Got it</button>'}</div>`, 'Burn needed'); $('#ok', d).onclick = () => d.close();
}
function openFresh() {
  const b = dayBook(today()), late = slip(), d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">Start fresh?</h1><p>This clears the ${fmt(b.owe)} calories you owe. ${late && late.late > 0 && Number.isFinite(late.eta) ? `Your goal date moves to <strong>${longDate(shift(today(), late.eta))}</strong>, which fits your current pace.` : 'Your goal date stays the same.'}</p><p class="soft">It’s a good choice if you were sick, hurt or away.</p><button class="btn" id="yes">Clear it and start fresh</button><button class="btn quiet" id="no">Keep it, I’ll catch up</button></div>`, 'Start fresh');
  $('#no', d).onclick = () => d.close();
  $('#yes', d).onclick = () => { S.move.fresh = today(); if (late && late.late > 0 && Number.isFinite(late.eta)) S.goal.due = shift(today(), late.eta); save(); d.close(); render(); toast(`Fresh start! ${S.goal.due ? `Aiming for ${longDate(S.goal.due)}` : ''}`); };
}
function backupNote() {
  const days = Object.values(S.log).filter(l => l.length).length;
  const since = S.backup ? (Date.now() - S.backup) / 864e5 : 99;
  if (me || days < 3 || since < 7) return '';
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
  const v = p || { sex: '', act: '', goal: 'keep' }, ft = p && p.unit === 'ft', inches = p ? p.cm / 2.54 : 0;
  let f = Math.floor(inches / 12), i = Math.round(inches - f * 12); if (i === 12) { f++; i = 0; }
  const radios = (name, map) => Object.entries(map).map(([k, x]) => `<label><input type="radio" name="${name}" value="${k}" required ${v[name] === k ? 'checked' : ''}><span>${x[1]}${x[2] ? `<small>${x[2]}</small>` : ''}</span></label>`).join('');
  return `<form id="pf" class="stack" novalidate>
  <fieldset><legend>Sex</legend><div class="pick h"><label><input type="radio" name="sex" value="f" ${v.sex === 'f' ? 'checked' : ''}>Female</label><label><input type="radio" name="sex" value="m" ${v.sex === 'm' ? 'checked' : ''}>Male</label></div></fieldset>
  <div class="two"><div class="field"><label for="age">Age</label><input id="age" inputmode="numeric" autocomplete="off" value="${p ? new Date().getFullYear() - p.born : ''}"></div>
  <div class="field"><label for="kg">Weight in kg</label><input id="kg" inputmode="decimal" autocomplete="off" value="${p ? p.kg : ''}"></div></div>
  <div class="field"><div class="lab">Height</div><div class="two" id="hcm" ${ft ? 'hidden' : ''}><input id="cm" aria-label="Height in centimeters" placeholder="cm" inputmode="decimal" autocomplete="off" value="${p ? Math.round(p.cm) : ''}"><button type="button" class="link" data-unit="ft">Use feet and inches</button></div>
  <div id="hft" ${ft ? '' : 'hidden'}><div class="two"><input id="ft" aria-label="Feet" placeholder="feet" inputmode="numeric" autocomplete="off" value="${p ? f : ''}"><input id="in" aria-label="Inches" placeholder="inches" inputmode="decimal" autocomplete="off" value="${p ? i : ''}"></div><button type="button" class="link" data-unit="cm">Use centimeters</button></div></div>
  <fieldset><legend>How active are you?</legend><div class="pick">${radios('act', ACT)}</div></fieldset>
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
  return { sex: r('sex'), born: new Date().getFullYear() - age, kg, cm: Math.round(cm * 10) / 10, unit: ft ? 'ft' : 'cm', act: r('act'), goal: S.profile ? S.profile.goal : 'keep' };
}
function viewSetup() {
  return `<div class="pad stack" style="padding-top:calc(2rem + env(safe-area-inset-top))"><div><h1>Let’s work out your daily target</h1><p class="soft" style="margin-top:.5rem">${me ? 'It’s saved to your account.' : 'This stays on your phone.'}</p></div>${profileForm(null, true)}<button class="link" data-do="restore">I have a backup to restore</button></div>`;
}

/* ---------- settings ---------- */
function viewSettings() {
  const pl = plan(S.profile), p = S.profile;
  return `<div class="pad set"><h1>Settings</h1>
  ${accountCard()}
  ${remindCard()}
  <section><h2>Look</h2><div class="pick" role="radiogroup" aria-label="Look"><label><input type="radio" name="look" value="pet" ${plain() ? '' : 'checked'}>${ic('paw')}<span>Pet mode<small>Your pet, the park, the shop and FitCoins</small></span></label><label><input type="radio" name="look" value="plain" ${plain() ? 'checked' : ''}>${ic('target')}<span>Normal mode<small>Just your food, exercise, quests and Fit Fam</small></span></label></div>${plain() ? `<p class="soft small">Your ${S.game.pet ? 'pet and ' : ''}FitCoins are kept, and finished quests still earn more. Switch back anytime.</p>` : ''}</section>
  <section><h2>Your target</h2><p>${fmt(pl.target)} calories a day. You burn about ${fmt(pl.burn)}.</p>${pl.why ? `<p class="soft">${pl.why}</p>` : ''}<p class="soft">${p.kg} kg, ${ACT[p.act][1].toLowerCase()}, goal: ${S.goal ? (S.goal.done ? 'stay at this weight' : (S.goal.up ? 'gain to ' : '') + goalKg(S.goal) + ' kg') : GOAL[p.goal][1].toLowerCase()}. Log your weight about once a week so the numbers stay right.</p><button class="btn quiet" data-do="goal">${S.goal ? 'Change goal' : 'Set a goal'}</button><button class="btn quiet" data-do="profile">Edit details</button></section>
  <section><h2>Backup</h2><p class="soft">${S.backup ? 'Last saved ' + new Date(S.backup).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) + '.' : 'Never saved.'} ${me ? 'Your account already saves everything. This is an extra copy you can keep.' : 'Your log lives only on this phone, so keep a copy in Files, Drive or a chat with yourself.'}</p><button class="btn" data-do="backup">Save backup</button><button class="btn quiet" data-do="restore">Restore backup</button></section>
  <section><h2>Your foods</h2>${S.foods.length ? '<div>' + S.foods.map(f => `<button class="row" data-editfood="${esc(f.i)}"><span>${esc(f.n)}<small>${esc(f.u[0][0])}</small></span><b>${fmt(f.k)}</b></button>`).join('') + '</div>' : '<p class="soft">Foods you create or change show up here.</p>'}<button class="btn quiet" data-do="newfood">Create a food</button></section>
  <section><h2>Where the numbers come from</h2><p class="soft">Filipino foods use the official food table from DOST-FNRI where it has them. Home-cooked dishes come from published recipes that give weights, so expect them to be within about 20%. Other basic foods use the USDA database. Packaged foods and Jollibee use published labels; Jollibee figures are from its US menu. If a label in your hand says something else, trust the label.</p><p class="soft">Burn needed is the exercise that keeps you on your goal date. If you burn more, the extra is added to what you can eat. If you skip it, it’s owed the next day. Exercise calories use standard activity values and count only what you burn above resting. They’re estimates too.</p><p class="soft">When you type what you ate, the app matches it to this table first, so the same words always give the same answer. If a food isn’t there, an AI works out what it’s made of, and the result is saved for everyone on this app. It also learns the portions you usually save. What you type is sent to the server for that.</p>${me ? '<button class="btn quiet" data-do="accuracy">Run the accuracy check</button>' : ''}</section>
  <section><h2>Start over</h2><button class="btn risk" data-do="wipe">${me ? 'Delete my account and data' : 'Delete everything on this phone'}</button></section></div>`;
}

/* ---------- render ---------- */
function render() {
  BOOK = null;
  const v = $('#view'), nav = $('#tabs');
  nav.hidden = !S.profile;
  if (!S.profile) { drawBuddy(); v.innerHTML = !standalone && !skipInstall ? viewInstall() : needsGate() ? viewGate() : viewSetup(); return; }
  v.innerHTML = ({ settings: viewSettings, move: viewMove, goal: viewGoal, today: viewToday, pet: viewPet })[tab]();
  if (tab !== 'today' && tab !== 'settings' && !(tab === 'pet' && S.game.pet && !plain())) v.insertAdjacentHTML('afterbegin', `<button class="gear" data-tab="settings" aria-label="Settings">${ic('settings')}</button>`);
  navLook(); if (tab === 'pet' && S.game.pet && !plain()) park.start($('#parkpet')); else park.stop(); drawBuddy();
  checkWins(); if (tab === 'today') nudgeOver();
  nav.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}
function navLook() { const b = $('#tabs [data-tab=pet]'), w = plain() ? 'Fit Fam' : 'Pet'; if (b.dataset.w === w) return; b.dataset.w = w; b.innerHTML = `<span>${ic(plain() ? 'heart-handshake' : 'paw')}</span>${w}`; }
document.addEventListener('change', e => { if (e.target.name !== 'look') return; const y = scrollY; S.game.plain = e.target.value === 'plain' ? true : undefined; petPart = 'park'; if (!save()) return; render(); scrollTo(0, y); $('[name=look]:checked').focus({ preventScroll: true }); toast(plain() ? 'Normal mode is on' : 'Pet mode is on'); });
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
  d.addEventListener('close', () => { const t = $('#toast'); if (d.contains(t)) document.body.append(t); if (typeof checkWins === 'function') checkWins(); });
});
function sheet(html, label) { const d = $('#sheet'), t = $('#toast'); if (d.contains(t)) document.body.append(t); d.innerHTML = html; d.setAttribute('aria-label', label); if (!d.open) d.showModal(); d.scrollTop = 0; return d; }

/* ---------- add food ---------- */
let addMeal = 0;
const guessMeal = () => { const h = new Date().getHours(); return h < 4 ? 3 : h < 10.5 ? 0 : h < 15 ? 1 : h < 18 ? 3 : h < 22 ? 2 : 3; };
const foodRow = f => { const u = f.u[0], k = f.k * u[1] / 100; return `<button class="row" data-food="${esc(f.i)}"><span>${esc(f.n)}<small>1 ${esc(u[0].replace(/^(1|100 g)$/, '$1')).replace(/^100 g$/, '100 g')}${f.s === 'r' ? ', estimate' : ''}</small></span><b>${fmt(k)}</b></button>`.replace('<small>1 100 g', '<small>100 g').replace(/<small>1 (\d)/, '<small>$1').replace(/<small>1 (half|third|quarter) /, '<small>$1 '); };
function openSearch(meal) {
  addMeal = meal; Q = null; const d = $('#search');
  d.innerHTML = `<div class="bar"><h1>What did you eat?</h1><button class="link" data-do="closesearch">Close</button></div><div class="askbox"><textarea id="q" rows="2" maxlength="400" enterkeyhint="go" autocomplete="off" spellcheck="false" placeholder="1 bowl of lomi and 2 tacos" aria-label="What did you eat?"></textarea><button class="btn" data-ask="go">Work out the calories</button></div><div class="res"></div>`;
  d.showModal(); results('');
  const q = $('#q'); q.oninput = () => { Q = null; results(q.value); }; q.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); askGo(); } };
}
function results(q) {
  const box = $('#search .res'); let h = '';
  if (!q.trim()) {
    const rec = S.recent.map(food).filter(Boolean).slice(0, 12), starters = ['rice', 'chickenadobo', 'porksinigang', 'friedegg', 'pandesal', 'nes3in1', 'luckyme', 'cjthigh', 'mango', 'banana'].map(food);
    h = `${knownRows()}<h2>${rec.length ? 'Recent' : 'Common foods'}</h2>` + (rec.length ? rec : starters).map(foodRow).join('');
  } else {
    const part = cut(q).pop() || q, plain = part.replace(/\b(\d+(\.\d+)?\s*(g|grams?|ml|kg)?|a|an|one|two|three|cups?|bowls?|servings?|orders?|pieces?|pcs?|slices?|glass(es)?|cans?|packs?|of|ng|na|some|half)\b/gi, ' ').trim(), { main, more } = find(plain || part);
    h = main.map(foodRow).join('') + (more.length ? `<h2>${main.length ? 'More from the USDA list' : 'From the USDA list'}</h2>` + more.map(foodRow).join('') : '');
    h = h ? '<h2>Or pick one from the list</h2>' + h : '<p class="soft" style="margin-top:1.25rem">Not in the food list. Tap the button above and the app will work it out.</p>';
  }
  box.innerHTML = h + `<button class="btn quiet" style="margin-top:1.25rem" data-do="newfood">Create a food</button>`; box.scrollTop = 0;
}
function openFood(f, entry) {
  const units = f.u.map(u => ({ n: u[0], g: u[1] })); if (!f.x) units.push({ n: 'grams', g: 1, gram: true });
  let ui = 0, q = 1;
  if (entry) { ui = entry.gram ? units.length - 1 : Math.max(0, units.findIndex(u => u.n === entry.unit)); q = entry.q; }
  const src = f.s === 'r' ? 'Estimate from a typical recipe.' : f.s === 'l' ? 'From the published label or menu.' : f.s === 'c' ? 'Your own food.' : f.s === 'f' ? 'Official Philippine data, DOST-FNRI.' : f.s === 'a' ? 'Worked out by AI from what you typed.' : 'From the USDA database.';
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
    d.close(); render(); if (!entry) react('eat');
    if (!entry) { toast(`Added ${data.k} calories to ${MEALS[data.m].toLowerCase()}`); const qi = $('#q'); if ($('#search').open && qi) { qi.value = ''; results(''); } }
  };
}
function remember(id) { S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 30); }
function stamp(k) { if (k === today() || !S.plan[k]) { const { burn, target } = plan(S.profile); S.plan[k] = { burn, target, need: needOn(k), m: aim() }; } }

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
  const F = f => ({ i: T(f.i), n: T(f.n), s: ['c', 'r', 'l', 'u', 'a', 'f'].includes(f.s) ? f.s : 'c', k: N(f.k), p: N(f.p), c: N(f.c), f: N(f.f), u: f.u.map(u => [T(u[0]), N(u[1])]), x: f.x ? 1 : undefined, from: f.from ? T(f.from) : undefined });
  n.own = (Array.isArray(d.own) ? d.own : []).slice(0, 80).map(cleanOwn).filter(Boolean); useOwn(n.own); // before the days that use them
  if (d.profile) { const p = d.profile; if (!ACT[p.act] || !GOAL[p.goal] || !FLOOR[p.sex]) throw 0; n.profile = { sex: p.sex, born: N(p.born), kg: N(p.kg), cm: N(p.cm), unit: p.unit === 'ft' ? 'ft' : 'cm', act: p.act, goal: p.goal, type: MODES[p.type] ? p.type : undefined }; }
  for (const [k, list] of Object.entries(d.log)) { if (!/^\d{4}-\d\d-\d\d$/.test(k)) throw 0; n.log[k] = list.map(e => ({ id: /^\w+$/.test(e.id) ? e.id : uid(), fid: T(e.fid), n: T(e.n), unit: T(e.unit), gram: !!e.gram, q: N(e.q), m: [0, 1, 2, 3].includes(e.m) ? e.m : 3, k: N(e.k), p: N(e.p), c: N(e.c), f: N(e.f), src: e.src ? F(e.src) : undefined })); }
  for (const [k, p] of Object.entries(d.plan || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.plan[k] = { burn: N(p.burn), target: N(p.target), need: p.need === undefined ? undefined : N(p.need), m: MODES[p.m] ? p.m : undefined };
  for (const [k, w] of Object.entries(d.weights || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.weights[k] = N(w);
  if (d.goal) { const g = d.goal, D = x => { if (x !== null && !/^\d{4}-\d\d-\d\d$/.test(x)) throw 0; return x; }; n.goal = { steps: g.steps.slice(0, 2).map(x => ({ kg: N(x.kg), mo: N(x.mo) })), at: 0, from: N(g.from), start: D(g.start), due: D(g.due), target: N(g.target), done: g.done ? true : undefined, up: g.up ? true : undefined, plus: g.up ? Math.min(GAIN[1], N(g.plus || 300)) : undefined }; if (!n.goal.steps.length) throw 0; }
  if (d.move) { const m = d.move, ok = o => Object.fromEntries(Object.entries(o || {}).filter(([k, x]) => /^[\d-]+:\d$/.test(k) && EX[x])); if (!['low', 'mix', 'str'].includes(m.style) || !/^\d{4}-\d\d-\d\d$/.test(m.start)) throw 0; n.move = { style: m.style, T: Math.max(15, Math.min(60, five(N(m.T)))), add: Math.min(15, N(m.add || 0)), start: m.start, fresh: /^\d{4}-\d\d-\d\d$/.test(m.fresh) ? m.fresh : undefined, pref: ok(m.pref), swap: ok(m.swap), week: Object.fromEntries(Object.entries(m.week || {}).filter(([k, l]) => /^[0-6]$/.test(k) && l.length && l.every(x => EX[x]))) }; }
  const slotOk = x => Number.isInteger(x) && x >= 0 && x < 100;
  for (const [k, l] of Object.entries(d.picks || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.picks[k] = l.filter(e => EX[e.x] && slotOk(e.slot)).map(e => ({ x: e.x, min: N(e.min), slot: e.slot }));
  for (const [k, l] of Object.entries(d.moves || {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) n.moves[k] = l.filter(e => EX[e.x]).map(e => ({ id: /^\w+$/.test(e.id) ? e.id : uid(), x: e.x, min: N(e.min), k: N(e.k), slot: slotOk(e.slot) ? e.slot : null }));
  const dayMap = (o, fn) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => /^\d{4}-\d\d-\d\d$/.test(k)).map(([k, x]) => [k, fn(x)]));
  n.menu = dayMap(d.menu, o => Object.fromEntries(Object.entries(o).filter(([m, p]) => /^[0-3]$/.test(m) && idea(p.i) && p.it.every(([f]) => byId.has(f))).map(([m, p]) => [m, { i: p.i, it: p.it.map(([f, g]) => [f, N(g)]) }]))); n.nah = (d.nah || []).filter(x => idea(x));
  n.water = dayMap(d.water, x => Math.min(8, N(x))); n.wins = dayMap(d.wins, l => l.filter(x => /^[a-z]+$/.test(x)));
  n.coins = dayMap(d.coins, l => ['burn', 'water', 'food', 'all'].filter(x => l.includes(x))); if (d.game) { const G = l => [...new Set((l || []).filter(i => ITEM[i]))]; n.game = { start: /^\d{4}-\d\d-\d\d$/.test(d.game.start) ? d.game.start : today(), own: G(d.game.own).filter(i => i !== 'scarf'), on: G(d.game.on), pet: Object.hasOwn(PETS, d.game.pet) ? d.game.pet : undefined, alt: Object.hasOwn(PETS, d.game.alt) ? d.game.alt : undefined, second: d.game.second ? true : undefined, name: d.game.name ? T(d.game.name).slice(0, 16) : undefined, first: d.game.first ? FIT.clean(d.game.first, 16) : undefined, hide: d.game.hide ? true : undefined, plain: d.game.plain ? true : undefined }; }
  if (d.me && d.me.finger) n.me = { finger: N(d.me.finger) }; n.dishes = (d.dishes || []).map(x => ({ n: T(x.n), cm: N(x.cm) }));
  n.known = (d.known || []).slice(0, 40).map(x => ({ v: x.v === 2 ? 2 : undefined, k: T(x.k), t: T(x.t), items: x.items.map(i => ({ name: T(i.name), amount: T(i.amount || ''), g: N(i.g), said: !!i.said, id: T(i.id || ''), k: N(i.k), p: N(i.p), c: N(i.c), f: N(i.f), x: i.x ? 1 : undefined, lo: N(i.lo || 0), hi: N(i.hi || 0), sizes: (i.sizes || []).slice(0, 3).map(([l, g]) => [T(l), N(g)]), why: T(i.why || ''), src: { kind: T(i.src.kind), t: i.src.t ? T(i.src.t) : undefined, u: typeof i.src.u === 'string' && /^https:\/\//.test(i.src.u) ? i.src.u.slice(0, 500) : undefined } })) }));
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
  goal: openGoal, weigh: openWeigh, timer: openTimer,
  library() { openAdd(tab === 'today' ? day : today(), true); }, famname: () => famName(), famhide: () => famHide(),
  pick: openPick, addex() { openAdd(tab === 'today' ? day : today()); }, catchup, later() { const s = slip(); if (!s) return; if (S.move) S.move.fresh = today(); S.goal.due = shift(today(), s.eta); save(); render(); toast(`Goal date moved to ${longDate(S.goal.due)}`); },
  stay() { S.goal = { steps: [{ kg: S.profile.kg, mo: 1 }], at: 0, from: S.profile.kg, start: today(), due: today(), target: plan(S.profile).burn, done: true }; if (S.move) { S.move.T = Math.min(30, S.move.T); S.move.add = 0; } stamp(today()); save(); if ($('#sheet').open) $('#sheet').close(); go('today'); toast(`Your target is ${fmt(plan(S.profile).target)} a day to stay steady`); },
  nextgoal() { const g = S.goal; g.steps = g.steps.slice(g.at + 1); const s = g.steps[0]; Object.assign(g, { at: 0, from: S.profile.kg, start: today(), due: shift(today(), Math.round(s.mo * 30.4)) }); replan(); stamp(today()); save(); go('goal'); openGoal(); },
  toquests() { const e = $('.qcard'); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }, pet() { petPart = 'shop'; if ($('#sheet').open) $('#sheet').close(); go('pet'); }, egg: openEgg, second: openSecond, rename: openName, addfood() { $('#sheet').close(); openSearch(guessMeal()); }, pushon() { pushStart(); }, pushoff() { pushStop(); }, burn: openBurn, left: openLeft, fresh: openFresh,
  skip() { skipInstall = true; render(); scrollTo(0, 0); },
  async install() { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice; installEvent = null; render(); },
  closesearch() { $('#search').close(); },
  newfood() { openCreate(null); },
  profile() { sheet(`<h1 style="font-size:1.5rem;margin-bottom:1.25rem">Your details</h1>${profileForm(S.profile, false)}`, 'Your details'); },
  accuracy: openCheck, wipe: wipeAll, logout, relog() { openGate('login'); }, signup() { openGate('signup'); },
  solo() { noAccount = true; try { localStorage.setItem('sabay.solo', '1'); } catch (e) { /* asks again next time */ } render(); scrollTo(0, 0); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if (t.do) DO[t.do]();
  else if (t.tab) { if (t.tab === 'today') day = today(); go(t.tab); }
  else if (b.id === 'add') { if (tab !== 'today') { day = today(); go('today'); } openSearch(day === today() ? guessMeal() : 0); }
  else if (t.step) { day = shift(day, +t.step); if (day > today()) day = today(); render(); }
  else if (t.more) { const [x, m] = t.more.split('|'); addPick(x, +m); }
  else if (t.move) { const [k, sl, x, m] = t.move.split('|'); openMove(k, sl === '' ? null : +sl, x, +m); }
  else if (t.tick) { const [k, sl, x, m, id] = t.tick.split('|'); tick(k, sl === '' ? null : +sl, x, +m, id); }
  else if (t.cal) { if (t.cal === '-' || t.cal === '+') { calM = shift(calM.slice(0, 8) + '15', t.cal === '-' ? -30 : 30).slice(0, 8) + '01'; calD = null; } else calD = t.cal; const c = $('#cal'); if (c) c.outerHTML = calendar(); }
  else if (t.day) { day = t.day; if (tab !== 'today') go('today'); else render(); }
  else if (t.addto) openSearch(+t.addto);
  else if (t.easy) { const [i, q] = t.easy.split('|'); addEasy(i, +q); }
  else if (t.rmex) { const [k, sl, id] = t.rmex.split('|'); dropEx(k, sl === '' ? null : +sl, id); }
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
  const first = !S.profile; if (first || p.kg !== S.profile.kg) S.weights[today()] = p.kg; S.profile = p; replan(); if (S.log[today()]) stamp(today());
  if (!save()) return; $('#sheet').close();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (first) { go('today'); if (new Date().getFullYear() - p.born >= 18) { openGoal(); return; } } else render();
  const pl = plan(p); toast(pl.why || `Your target is ${fmt(pl.target)} calories a day`);
});
document.addEventListener('input', e => { const f = e.target.closest('form'), er = f && $('.err', f); if (er) er.hidden = true; });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; const n = today(); if (n !== lastToday) { if (day === lastToday) day = n; lastToday = n; } if (S.profile && !document.querySelector('dialog[open]') && !document.querySelector('form')) render(); });

document.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic); });
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const ready = w => toast('A new version is ready', 'Update', () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('update'); });
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    const watch = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); }); watch(reg.installing); // it may have started already
    reg.addEventListener('updatefound', () => watch(reg.installing));
  }).catch(() => {});
}
