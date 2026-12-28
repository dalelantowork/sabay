'use strict';
/* Type what you ate. The server reads it with AI; the phone can do a simpler version by itself. */
let Q = null; // { text, items, ask, busy, err, simple }
const phrase = t => norm(t);
const NUMS = { a: 1, an: 1, one: 1, isang: 1, isa: 1, two: 2, dalawang: 2, dalawa: 2, three: 3, tatlong: 3, tatlo: 3, four: 4, apat: 4, five: 5, lima: 5, limang: 5, six: 6, half: .5, kalahating: .5 };
const cut = t => t.split(/\s*(?:,|;|\+|&|\n|\band\b|\bwith\b|\bplus\b|\btapos\b|\bsaka\b|\bat\b)\s*/i).map(s => s.trim()).filter(s => s.length > 1);
const single = w => w.length > 3 && /[^su]s$/.test(w) ? w.replace(/(tch|sh|x|o)es$/, '$1').replace(/s$/, '') : w;
function bestMatch(name) { let one = norm(name).split(' ').map(single).join(' '); one = { egg: 'fried egg', adobo: 'chicken adobo', milk: 'whole milk', soda: 'coke', kape: 'coffee', kanin: 'white rice' }[one] || one; const a = find(one), b = find(name); return a.main[0] || b.main[0] || a.more[0] || b.more[0]; }
function simple(text) { // no internet: match each part to the food list
  const items = [], miss = [];
  for (const raw of cut(text)) {
    let s = ' ' + raw.toLowerCase().replace(/½/g, '1/2').replace(/¼/g, '1/4').replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => +b ? String(a / b) : m) + ' ', q = null, g = null, u = null; const w = s.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|grams?|g|ml)\b/); if (w) { g = +w[1] * (/^k/.test(w[2]) ? 1000 : 1); s = s.replace(w[0], ' '); }
    const n = s.match(/\s(\d+(?:\.\d+)?)\s/) || s.match(new RegExp(`\\s(${Object.keys(NUMS).join('|')})\\s`)); if (n) { q = NUMS[n[1]] ?? +n[1]; s = s.replace(n[1], ' '); } const un = s.match(/\s(cup|bowl|serving|order|piece|pc|pcs|slice|glass|can|pack|tbsp|tsp|plate|stick)s?\s/); if (un) { u = un[1].replace(/^pcs?$/, 'piece'); s = s.replace(un[0], ' '); }
    const name = s.replace(/\b(of|ng|na|some|the|about|around|maybe|a|an|half|small|medium|large|big|ate|i|had|my)\b/g, ' ').trim(), f = name && bestMatch(name); if (!f) { miss.push(raw); continue; }
    const unit = (u && f.u.find(x => x[0].startsWith(u))) || f.u[0], grams = g ?? (q ?? 1) * unit[1], src = f.s === 'u' ? 'usda' : f.s === 'l' ? 'label' : f.s === 'r' ? 'recipe' : 'mine';
    items.push({ name: f.n, amount: raw, g: Math.round(grams), said: g != null, id: f.i, k: f.k, p: f.p, c: f.c, f: f.f, x: f.x, lo: 0, hi: 0, sizes: [], why: g != null ? '' : `Counted as ${q ?? 1} × ${unit[0]}`, src: { kind: src } });
  }
  return { items, ask: miss.length ? `I couldn’t match “${miss[0]}”. Try another name for it.` : '' };
}
async function askGo(fix) {
  const box = $('#q'); const text = Q && fix ? Q.text : box.value.trim(); if (text.length < 2) { box.focus(); toast('Type what you ate first.'); return; } box.blur && box.blur();
  const k = phrase(text), saved = !fix && S.known.find(x => x.k === k); if (saved) { Q = { text, items: JSON.parse(JSON.stringify(saved.items)), ask: '', known: true }; showAsk(); return; }
  if (self.DEMO || !me) { Q = { text, ...simple(text), simple: self.DEMO ? 'demo' : 'solo' }; showAsk(); return; }
  const mine = Q = { ...(fix ? Q : { items: [] }), text, busy: true, err: '' }; showAsk(); const slow = setTimeout(() => { const p = $('#busy'); if (p) p.textContent = 'Still checking. Unusual foods take longer because the app looks them up online.'; }, 5000);
  try { const r = await api('food', { text, fix: fix || '' }, 60000); if (Q === mine) { Q = { text, items: r.items, ask: r.ask, web: r.web, fixed: !!fix }; showAsk(); } }
  catch (e) { if (Q === mine) { if (e.status === 401) cloudState = 'out'; Q = fix ? { ...mine, busy: false, err: e.message } : { text, ...simple(text), simple: 'down', err: e.message }; showAsk(); } }
  clearTimeout(slow);
}
const kOf = i => i.k * i.g / 100;
const SRC = { usda: 'USDA food data', label: 'Published label or menu', recipe: 'Typical recipe', ai: 'AI estimate', mine: 'Your own food' };
function showAsk() {
  const box = $('#search .res'); if (!box) return; if (!Q) { results($('#q').value); return; }
  if (Q.busy) { box.innerHTML = `<div class="busy" role="status"><i></i><p id="busy">Working out your calories…</p></div>`; return; }
  const t = Q.items.reduce((a, i) => a + kOf(i), 0), wide = Q.items.reduce((a, i) => a + (i.lo ? kOf(i) - i.lo * i.g / (i.g0 ??= i.g) : 0), 0), up = Q.items.reduce((a, i) => a + (i.hi ? i.hi * i.g / (i.g0 ??= i.g) - kOf(i) : 0), 0);
  box.innerHTML = `${Q.err ? `<p class="warn" style="margin-top:1rem">${esc(Q.err)}</p>` : ''}${Q.simple === 'down' ? '<p class="soft small">Here’s a simpler match from the food list instead.</p>' : Q.simple === 'solo' ? '<p class="soft small" style="margin-top:1rem">Matched from the food list. Log in under Settings to use the smart version.</p>' : Q.simple === 'demo' ? '<p class="soft small" style="margin-top:1rem">This test copy only matches the food list. The AI works on your real site.</p>' : ''}
  ${Q.items.length ? `<div class="big" style="margin-top:1rem"><b id="qt">${fmt(t)}</b><span>calories</span></div>${wide + up > 30 ? `<p class="soft small" id="qr">Likely ${fmt(t - wide)} to ${fmt(t + up)}</p>` : ''}${Q.known ? '<p class="soft small">Same as last time you logged this.</p>' : ''}` : ''}
  ${Q.ask ? `<p class="note" style="margin:1rem 0 0">${esc(Q.ask)}</p>` : ''}
  ${Q.items.map((i, n) => `<div class="item"><div class="ihead"><h2>${esc(i.name)}</h2><b>${fmt(kOf(i))}</b></div><p class="soft small">${i.x ? '' : `${fmt(i.g)} g. `}Protein ${fmt(i.p * i.g / 100)} g, carbs ${fmt(i.c * i.g / 100)} g, fat ${fmt(i.f * i.g / 100)} g</p>
    ${i.sizes.length ? `<div class="chips">${i.sizes.map(([l, g]) => `<button data-sz="${n}|${g}" aria-pressed="${g === i.g}">${esc(l)}, ${g} g</button>`).join('')}</div>` : ''}
    <div class="step"><button data-ig="${n}|-1" aria-label="Less ${esc(i.name)}">−</button><output>${i.x ? `${+(i.g / 100).toFixed(2)} order${i.g === 100 ? '' : 's'}` : `${fmt(i.g)} g`}</output><button data-ig="${n}|1" aria-label="More ${esc(i.name)}">+</button></div>
    <p class="soft small">${i.why ? esc(i.why.replace(/\.?$/, '.')) + ' ' : ''}${i.src.u && /^https:\/\//.test(i.src.u) ? `Source: <a href="${esc(i.src.u)}" target="_blank" rel="noopener">${esc(i.src.t || 'website')}</a>` : `Source: ${SRC[i.src.kind] || 'AI estimate'}`}</p><button class="link small" data-irm="${n}">Remove</button></div>`).join('')}
  ${Q.items.length ? `<div class="field" style="margin-top:1.25rem"><label for="qm">Meal</label><select id="qm">${MEALS.map((m, i) => `<option value="${i}" ${i === addMeal ? 'selected' : ''}>${m}</option>`).join('')}</select></div><button class="btn addall" data-ask="save">Add ${fmt(t)} calories</button>` : ''}
  ${Q.simple ? '' : `<form id="fixf" class="fix"><label for="fx">${Q.ask ? 'Answer, or tell it what’s different' : 'Not quite right? Tell it what’s different'}</label><div><input id="fx" autocomplete="off" maxlength="200" placeholder="It was a small bowl, no egg"><button class="btn">Update</button></div></form>`}
  <button class="link" data-ask="back">Back to the food list</button>`;
  const m = $('#qm', box); if (m) m.onchange = () => { addMeal = +m.value; }; box.scrollTop = Q.keep || 0; Q.keep = 0;
}
function saveAsk() {
  if (!Q || !Q.items.length) return; const r1 = v => Math.round(v * 10) / 10, k = day, add = [];
  for (const i of Q.items) {
    let f = i.id && food(i.id); const s = i.g / 100;
    if (!f) { // keep foods the AI worked out, so they show up in search next time
      const nm = norm(i.name); f = { i: 'a' + uid(), n: i.name, s: 'a', k: i.k, p: i.p, c: i.c, f: i.f, u: [['serving', i.g]] }; const at = S.foods.findIndex(x => x.s === 'a' && norm(x.n) === nm); if (at >= 0) { f.i = S.foods[at].i; S.foods[at] = f; } else S.foods.push(f); const ai = S.foods.filter(x => x.s === 'a'); if (ai.length > 150) S.foods.splice(S.foods.indexOf(ai[0]), 1);
    }
    add.push({ id: uid(), fid: f.i, n: i.name, unit: f.x ? f.u[0][0] : 'grams', gram: !f.x, q: f.x ? +s.toFixed(2) : i.g, m: addMeal, k: Math.round(i.k * s), p: r1(i.p * s), c: r1(i.c * s), f: r1(i.f * s), src: byId.has(f.i) ? undefined : strip(f) }); remember(f.i);
  }
  S.log[k] = [...entries(k), ...add]; if (!Q.simple) S.known = [{ k: phrase(Q.text), t: Q.text.slice(0, 120), items: Q.items.map(({ g0, ...i }) => ({ ...i, lo: g0 ? Math.round(i.lo * i.g / g0) : i.lo, hi: g0 ? Math.round(i.hi * i.g / g0) : i.hi })) }, ...S.known.filter(x => x.k !== phrase(Q.text))].slice(0, 40);
  stamp(k); if (!save()) return; const t = total(add), m = MEALS[addMeal].toLowerCase(); Q = null; $('#search').close(); go('today'); toast(`Added ${fmt(t)} calories to ${m}`, 'Undo', () => { const ids = add.map(e => e.id); S.log[k] = S.log[k].filter(e => !ids.includes(e.id)); save(); render(); });
}
const knownRows = () => S.known.length ? `<h2>Say it again</h2>${S.known.slice(0, 4).map((x, n) => `<button class="row" data-known="${n}"><span>${esc(x.t)}<small>${x.items.map(i => esc(i.name)).join(', ')}</small></span><b>${fmt(x.items.reduce((a, i) => a + kOf(i), 0))}</b></button>`).join('')}` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset, keep = () => { Q.keep = $('#search .res').scrollTop; };
  if (t.ask === 'go') askGo(); else if (t.ask === 'save') saveAsk(); else if (t.ask === 'back') { Q = null; showAsk(); }
  else if (t.sz) { const [n, g] = t.sz.split('|').map(Number), i = Q.items[n]; i.g0 ??= i.g; i.g = g; keep(); showAsk(); }
  else if (t.ig) { const [n, d] = t.ig.split('|').map(Number), i = Q.items[n], st = i.x ? 50 : i.g < 40 || (i.g === 40 && d < 0) ? 5 : i.g < 200 || (i.g === 200 && d < 0) ? 10 : 25; i.g0 ??= i.g; i.g = Math.max(i.x ? 50 : 5, d > 0 ? Math.floor(i.g / st) * st + st : Math.ceil(i.g / st) * st - st); keep(); showAsk(); }
  else if (t.irm) { Q.items.splice(+t.irm, 1); keep(); if (!Q.items.length) Q = null; showAsk(); }
  else if (t.known) { const x = S.known[+t.known]; $('#q').value = x.t; Q = { text: x.t, items: JSON.parse(JSON.stringify(x.items)), ask: '', known: true }; showAsk(); }
});
document.addEventListener('submit', e => { if (e.target.id !== 'fixf') return; e.preventDefault(); const v = $('#fx').value.trim(); if (v) askGo(v); });
