'use strict';
/* Meal ideas. Calories come from the same food list and recipes used for logging. */
const INGN = { shoulder: 'pork shoulder (kasim)', belly: 'pork belly (liempo)', gpork: 'ground pork', chuck: 'beef chuck', sirloin: 'beef sirloin', thigh: 'chicken thighs, no bones', drum: 'chicken drumsticks, meat only', breast: 'chicken breast', bangus: 'bangus', shrimp: 'shrimp, peeled', egg: 'eggs', potato: 'potato', carrot: 'carrot', bell: 'bell pepper', tomato: 'tomato', tsauce: 'tomato sauce', onion: 'onion', garlic: 'garlic', radish: 'radish (labanos)', beans: 'string beans (sitaw)', kang: 'kangkong', eggplant: 'eggplant', okra: 'okra', soy: 'soy sauce', vinegar: 'vinegar', oil: 'cooking oil', sugar: 'sugar', patis: 'fish sauce (patis)', raisin: 'raisins', hotdog: 'hotdog', ginger: 'ginger', tamarind: 'tamarind pulp, or sinigang mix', peas: 'green peas', cabbage: 'cabbage', pechay: 'pechay', chayote: 'sayote', ampalaya: 'ampalaya', squash: 'squash (kalabasa)', mung: 'monggo, already boiled', malung: 'malunggay leaves', rice: 'cooked rice', ricenoodle: 'bihon, already soaked and cooked', corn: 'corn on the cob', starch: 'cornstarch', oyster: 'oyster sauce', calamansi: 'calamansi juice', mayo: 'mayonnaise', tofu: 'firm tofu (tokwa)', cucumber: 'cucumber', tuna: 'canned tuna in water, drained', pliver: 'pork liver', lspread: 'liver spread', cheese: 'cheese' };
const SPOON = { soy: 16, vinegar: 15, oil: 13.6, patis: 18, sugar: 12.5, oyster: 18, calamansi: 15, mayo: 13.8, starch: 8, raisin: 9 };
const HOW = {
  chickenadobo: ['Brown the garlic in the oil, then brown the chicken on both sides.', 'Add the soy sauce, vinegar, sugar, a bay leaf, pepper and 1 cup of water. Don’t stir until it boils.', 'Cover and simmer for 30 minutes, until the chicken has no pink inside.', 'Uncover and simmer until the sauce thickens. Spoon off the fat on top.'],
  porksinigang: ['Boil the pork in plenty of water and skim off the foam.', 'Add the onion and tomato. Simmer for about 1 hour, until the pork is tender.', 'Add the radish, beans and eggplant and cook for 5 minutes.', 'Stir in the tamarind and fish sauce. Add the kangkong last and turn off the heat.'],
  fishsinigang: ['Boil water with the onion and tomato for 5 minutes.', 'Add the radish and eggplant and cook for 5 minutes.', 'Add the bangus and tamarind. Simmer for 8 to 10 minutes, until the fish flakes easily.', 'Season with the fish sauce, add the kangkong and turn off the heat.'],
  tinola: ['Cook the ginger, garlic and onion in the oil until soft.', 'Add the chicken and fish sauce and stir for 5 minutes.', 'Add water to cover and simmer for 25 minutes, until the chicken has no pink inside.', 'Add the sayote for 5 minutes, then the malunggay for 1 minute.'],
  nilaga: ['Cover the beef and onion with water. Boil and skim off the foam.', 'Simmer for 1.5 to 2 hours, until tender.', 'Add the potato and corn and cook for 15 minutes.', 'Add the cabbage, pechay and fish sauce and cook for 3 minutes.'],
  menudo: ['Cook the garlic and onion in the oil. Add the pork and brown it.', 'Add the soy sauce, tomato sauce and 1 cup of water. Simmer for 30 minutes.', 'Add the liver, potato, carrot and hotdog. Cook for 15 minutes, until the potato is soft and the liver is cooked through.', 'Add the raisins and bell pepper for the last 3 minutes.'],
  afritada: ['Cook the garlic and onion in the oil, then brown the chicken.', 'Add the tomato sauce, fish sauce and 1 cup of water. Simmer for 20 minutes.', 'Add the potato and carrot and cook for 15 minutes, until soft and the chicken has no pink inside.', 'Add the bell pepper for the last 3 minutes.'],
  giniling: ['Cook the garlic and onion in the oil. Add the pork and stir until no pink is left.', 'Add the soy sauce, tomato sauce and half a cup of water.', 'Add the potato and carrot. Cover for 12 minutes, until soft.', 'Stir in the peas and cook for 2 minutes.'],
  chopsuey: ['Stir-fry the onion and chicken in the oil until the chicken is white all through.', 'Add the shrimp and cook until pink.', 'Add the carrot and beans, then the cabbage and bell pepper. Stir for 4 minutes.', 'Mix the oyster sauce and cornstarch with half a cup of water, pour in and stir until thick.'],
  pinakbet: ['Brown the pork in the oil. Add the onion and tomato.', 'Add the squash and half a cup of water. Cover for 5 minutes.', 'Add the beans, eggplant, okra and ampalaya. Cover for 8 minutes.', 'Season with a little bagoong or salt.'],
  monggo: ['Brown the pork in the oil. Add the garlic, onion and tomato.', 'Add the boiled monggo and 2 cups of water. Simmer for 10 minutes.', 'Season with the fish sauce, then add the malunggay for 1 minute.'],
  paksiwisda: ['Put the ginger, garlic and onion in a pot and lay the fish on top.', 'Add the vinegar and 1 cup of water. Boil without stirring.', 'Add the eggplant and ampalaya and cover for 10 to 12 minutes, until the fish flakes easily.', 'Season with salt.'],
  bistek: ['Marinate thin beef slices in the soy sauce, calamansi and pepper for 30 minutes.', 'Cook the onion rings in the oil until just soft, then set aside.', 'Cook the beef in the same pan for 3 minutes a side.', 'Add the marinade and half a cup of water. Simmer until tender and top with the onions.'],
  tortang: ['Grill or broil the eggplant until soft, then peel it.', 'Flatten it with a fork and dip it in the beaten egg.', 'Fry in the oil for 3 minutes a side, until the egg is set.'],
  bihon: ['Stir-fry the onion and chicken in the oil until the chicken is white all through.', 'Add the carrot, beans and cabbage and stir for 3 minutes.', 'Add the soy sauce and the cooked bihon. Toss for 3 minutes.', 'Serve with calamansi.'],
  arrozcaldo: ['Cook the ginger, garlic and onion in the oil. Add the chicken and stir for 5 minutes.', 'Add the cooked rice, fish sauce and 5 cups of water.', 'Simmer for 25 minutes, stirring often, until thick and the chicken has no pink inside.'],
  tapa: ['Mix thin beef slices with the soy sauce, sugar, garlic and pepper. Chill for 1 hour or overnight.', 'Fry in the oil over medium heat until browned and cooked through.'],
  kangkongado: ['Brown the garlic in the oil.', 'Add the kangkong stems, soy sauce and vinegar and cook for 2 minutes.', 'Add the leaves and cook for 1 minute.'],
  tofuveg: ['Fry the tofu cubes in the oil until golden.', 'Add the garlic, carrot and beans and stir for 3 minutes.', 'Add the cabbage, oyster sauce and a splash of water. Cook for 2 minutes.'],
  ensalada: ['Slice the tomato, cucumber and onion.', 'Mix the vinegar, sugar, salt and pepper and toss everything together.'],
  chickensalad: ['Boil the chicken for 15 minutes, until it has no pink inside. Let it cool and shred it.', 'Slice the vegetables thinly.', 'Mix the mayonnaise, calamansi and pepper. Toss everything together.'],
  tunasalad: ['Drain the tuna.', 'Mix it with the mayonnaise, chopped onion, calamansi and pepper.'],
  sinangag: ['Brown the garlic in the oil.', 'Add day-old rice and a little salt. Stir for 4 minutes.'],
  rice: ['Cook your rice as usual. Weigh or measure it after cooking.'],
  tilapia: ['Rub the fish with salt, pepper and calamansi.', 'Grill or steam for 5 minutes a side, until it flakes easily.'],
  chickenbreast: ['Rub the chicken with salt, pepper and garlic.', 'Cook in a lightly oiled pan for 6 to 7 minutes a side, until it has no pink inside.'],
  boiledegg: ['Boil for 10 minutes, then cool in cold water and peel.'], friedegg: ['Fry in 1 teaspoon of oil until the white is set.'], omelet: ['Beat the eggs with a pinch of salt.', 'Cook in 1 teaspoon of oil until set, then fold.'],
  oatsdry: ['Add 1 cup of water for every 40 g of oats.', 'Cook for 3 to 5 minutes, stirring.'], corncob: ['Boil for 10 minutes. Skip the butter.'], kamote: ['Boil for 20 to 25 minutes, until soft.']
};
// [food, grams, 'x' if the amount can change to fit your calories]. Meals: 0 breakfast, 1 lunch or dinner, 3 snack.
const IDEAS = [
  ['eggdesal', 0, 10, 'Eggs, pandesal and banana', [['boiledegg', 100], ['pandesal', 45, 'p'], ['banana', 90]], 'quick veg'],
  ['silog', 0, 15, 'Garlic rice, egg and tomato', [['sinangag', 110, 'x'], ['friedegg', 46, 'p'], ['tomato', 100]], 'quick veg'],
  ['oats', 0, 7, 'Oatmeal with banana and peanut butter', [['oatsdry', 40, 'x'], ['banana', 90], ['pb', 16]], 'quick veg'],
  ['tunatoast', 0, 8, 'Tuna sandwich with cucumber', [['wheatbread', 64], ['tunasalad', 80, 'x'], ['cucumber', 80]], 'quick fish'],
  ['tapsi', 0, 15, 'Tapa, rice and cucumber', [['tapa', 70, 'x'], ['rice', 100, 'x'], ['cucumber', 80]], 'quick meat'],
  ['lugaw', 0, 40, 'Arroz caldo with egg', [['arrozcaldo', 280, 'x'], ['boiledegg', 50]], 'chicken'],
  ['omtoast', 0, 10, 'Omelet, toast and tomato', [['omelet', 122], ['wheatbread', 32, 'p'], ['tomato', 100]], 'quick veg'],
  ['m-adobo', 1, 50, 'Chicken adobo with kangkong', [['chickenadobo', 130, 'x'], ['rice', 120, 'x'], ['kangkong', 100]], 'chicken'],
  ['m-sinib', 1, 90, 'Pork sinigang', [['porksinigang', 300, 'x'], ['rice', 100, 'x']], 'meat'],
  ['m-sinif', 1, 30, 'Bangus sinigang', [['fishsinigang', 400, 'x'], ['rice', 130, 'x']], 'fish'],
  ['m-tinola', 1, 45, 'Chicken tinola', [['tinola', 320, 'x'], ['rice', 110, 'x']], 'chicken'],
  ['m-nilaga', 1, 120, 'Beef nilaga', [['nilaga', 320, 'x'], ['rice', 90, 'x']], 'meat'],
  ['m-menudo', 1, 55, 'Pork menudo and salad', [['menudo', 150, 'x'], ['rice', 110, 'x'], ['ensalada', 150]], 'meat'],
  ['m-afri', 1, 45, 'Chicken afritada', [['afritada', 180, 'x'], ['rice', 120, 'x']], 'chicken'],
  ['m-gini', 1, 25, 'Pork giniling with cucumber', [['giniling', 140, 'x'], ['rice', 110, 'x'], ['cucumber', 100]], 'meat quick'],
  ['m-chop', 1, 20, 'Chopsuey and grilled chicken', [['chopsuey', 180, 'x'], ['chickenbreast', 70, 'x'], ['rice', 100, 'x']], 'chicken quick'],
  ['m-tila', 1, 20, 'Grilled tilapia and tomato salad', [['tilapia', 110, 'x'], ['rice', 130, 'x'], ['ensalada', 150]], 'fish quick'],
  ['m-pinak', 1, 35, 'Pinakbet and grilled fish', [['pinakbet', 160, 'x'], ['tilapia', 80, 'x'], ['rice', 100, 'x']], 'fish'],
  ['m-monggo', 1, 30, 'Ginisang monggo with fish', [['monggo', 200, 'x'], ['tilapia', 60, 'x'], ['rice', 80, 'x']], 'fish'],
  ['m-paksiw', 1, 25, 'Paksiw na isda and kangkong', [['paksiwisda', 200, 'x'], ['rice', 130, 'x'], ['kangkongado', 100]], 'fish'],
  ['m-bistek', 1, 50, 'Bistek with cabbage', [['bistek', 110, 'x'], ['rice', 110, 'x'], ['cabbage', 120]], 'meat'],
  ['m-salad', 1, 25, 'Chicken salad bowl', [['chickensalad', 330, 'x'], ['boiledegg', 50], ['wheatbread', 32, 'p']], 'chicken quick'],
  ['m-bihon', 1, 30, 'Pancit bihon with egg', [['bihon', 200, 'x'], ['boiledegg', 50, 'p']], 'chicken quick'],
  ['m-tofu', 1, 20, 'Tofu and vegetable stir-fry', [['tofuveg', 170, 'x'], ['rice', 110, 'x']], 'veg quick'],
  ['m-torta', 1, 25, 'Tortang talong and tomato', [['tortang', 170], ['rice', 100, 'x'], ['tomato', 100]], 'veg quick'],
  ['s-mango', 3, 2, 'Fresh mango', [['mango', 150, 'x']], 'quick veg'],
  ['s-water', 3, 2, 'Watermelon', [['watermelon', 300, 'x']], 'quick veg'],
  ['s-bpb', 3, 2, 'Banana with peanut butter', [['banana', 90], ['pb', 12, 'x']], 'quick veg'],
  ['s-egg', 3, 12, 'Boiled egg and cucumber', [['boiledegg', 50, 'p'], ['cucumber', 100]], 'quick veg'],
  ['s-corn', 3, 12, 'Boiled corn', [['corncob', 103, 'p']], 'quick veg'],
  ['s-kamote', 3, 25, 'Boiled kamote', [['kamote', 150, 'x']], 'veg'],
  ['s-nuts', 3, 1, 'Small handful of peanuts', [['peanuts', 22, 'x']], 'quick veg'],
  ['s-tuna', 3, 3, 'Crackers and tuna', [['skyflakes', 25], ['tunasalad', 40, 'x']], 'quick fish']
].map(([i, m, min, n, it, tags]) => ({ i, m, min, n, it, tags: tags.split(' ') }));
const idea = i => IDEAS.find(x => x.i === i);
const TAGS = { all: 'All', quick: '25 min or less', chicken: 'Chicken', fish: 'Fish', meat: 'Pork or beef', veg: 'No meat' };
const kcalOf = its => its.reduce((a, [f, g]) => a + food(f).k * g / 100, 0), protOf = its => its.reduce((a, [f, g]) => a + food(f).p * g / 100, 0);
function fit(x, want) { // size the flexible parts to your calories, rice first, then the main dish
  const unit = f => food(f).u[0][1], its = x.it.map(([f, g, v]) => [f, g, v]);
  const gap = () => want - kcalOf(its), turn = (e, lo, hi) => { const k = food(e[0]).k / 100, g = e[1] + gap() / k; e[1] = e[2] === 'p' ? Math.max(1, Math.min(3, Math.round(g / unit(e[0])))) * unit(e[0]) : Math.max(lo, Math.min(hi, five(g))); };
  const rice = its.find(e => e[2] && ['rice', 'sinangag'].includes(e[0])), rest = its.filter(e => e[2] && e !== rice);
  if (rice) turn(rice, 60, 240); if (Math.abs(gap()) > 15) for (const e of rest) turn(e, five(x.it.find(b => b[0] === e[0])[1] * .6), five(x.it.find(b => b[0] === e[0])[1] * 1.6)); if (rice) turn(rice, 60, 240);
  return its.map(([f, g]) => [f, Math.round(g)]);
}
const SHARE = [.25, .33, .3, .12];
const menu = k => S.menu[k] || {};
function budget(k, m) { // share what's left of today between the meals still open
  const T = allow(k), es = entries(k), open = [0, 1, 2, 3].filter(i => i === m || (!es.some(e => e.m === i) && !menu(k)[i])), used = total(es) + Object.entries(menu(k)).reduce((a, [i, p]) => a + (+i === m ? 0 : kcalOf(p.it)), 0);
  const b = (T - used) * SHARE[m] / open.reduce((a, i) => a + SHARE[i], 0); return Math.round(Math.max(m === 3 ? 80 : 250, Math.min(T * (m === 3 ? .18 : .45), b)) / 10) * 10;
}
const kind = m => m === 0 ? 0 : m === 3 ? 3 : 1;
const options = m => IDEAS.filter(x => x.m === kind(m) && !S.nah.includes(x.i));
const part = (f, g) => { // household measure next to the grams
  const x = food(f), u = x.u[0], q = g / u[1]; if (/^cup/.test(u[0])) { const n = Math.round(q * 4); return `${g} g${n ? `, about ${['', '¼', '½', '¾'][n % 4] && n < 4 ? ['', '¼', '½', '¾'][n] : Math.floor(n / 4) + ['', '¼', '½', '¾'][n % 4]} cup${n > 4 ? 's' : ''}` : ''}`; }
  if (['tbsp', 'tsp'].includes(u[0])) return `${g} g, about ${+(Math.round(q * 2) / 2 || .5)} ${u[0]}`; if (/bowl|serving|cheek|slice$/.test(u[0]) && x.i !== 'wheatbread') return `${g} g`;
  const n = Math.round(q * 2) / 2; return Math.abs(n * u[1] - g) < u[1] * .2 && n ? `${n} ${u[0].replace(/,.*/, '')}${n > 1 ? 's' : ''} (${g} g)` : `${g} g`;
};
let ideaTag = 'all';
function openIdeas(m) {
  const b = budget(day, m), left = allow(day) - total(entries(day)), d = sheet('', `${MEALS[m]} ideas`);
  const draw = () => {
    const list = options(m).filter(x => ideaTag === 'all' || x.tags.includes(ideaTag)).map(x => { const it = fit(x, b); return { x, it, k: kcalOf(it), p: protOf(it) }; }).sort((a, c) => Math.abs(a.k - b) - Math.abs(c.k - b) - (a.p - c.p) * 4);
    d.innerHTML = `<div class="stack"><div><h1 style="font-size:1.5rem">${MEALS[m]} ideas</h1><p class="soft">${left < 150 ? aim() === 'gain' ? 'You’ve reached today’s target. Anything more is a bonus.' : 'You’ve eaten close to today’s target, so these are light options.' : `Sized to about ${fmt(b)} calories to fit your day.`}</p></div>
    ${m === 3 ? '' : `<div class="chips">${Object.entries(TAGS).filter(([t]) => t === 'all' || options(m).some(x => x.tags.includes(t))).map(([t, n]) => `<button data-tag="${t}" aria-pressed="${t === ideaTag}">${n}</button>`).join('')}</div>`}
    <div>${list.map(o => `<button class="row" data-idea="${o.x.i}"><span>${o.x.n}<small>${o.it.map(([f, g]) => `${food(f).n.split(',')[0].toLowerCase()} ${g} g`).join(', ')}</small><small>${o.x.min} min, ${fmt(o.p)} g protein</small></span><b>${fmt(o.k)}</b></button>`).join('') || '<p class="soft">Nothing here. Try another filter.</p>'}</div>${S.nah.length ? '<button class="link" data-unhide>Show hidden ideas again</button>' : ''}</div>`;
    d.querySelectorAll('[data-tag]').forEach(e => e.onclick = () => { ideaTag = e.dataset.tag; draw(); });
    d.querySelectorAll('[data-idea]').forEach(e => e.onclick = () => { const o = list.find(z => z.x.i === e.dataset.idea); openIdea(o.x, o.it, m); });
    const u = $('[data-unhide]', d); if (u) u.onclick = () => { S.nah = []; save(); draw(); };
  };
  if (ideaTag !== 'all' && !options(m).some(x => x.tags.includes(ideaTag))) ideaTag = 'all'; draw();
}
let cookFor = 2;
const half = n => n % 1 ? (n > 1 ? Math.floor(n) : '') + '½' : n;
function recipe(f, g) {
  const r = REC[f], how = HOW[f]; if (!how) return ''; const x = food(f), all = g * cookFor;
  const amt = (n, v) => n === 'egg' ? `${Math.max(1, Math.round(v / 50))}` : n === 'garlic' ? `${Math.max(1, Math.round(v / 4))} cloves` : SPOON[n] ? (v / SPOON[n] < .75 ? `${half(Math.max(.5, Math.round(v / SPOON[n] * 6) / 2))} tsp` : `${half(Math.round(v / SPOON[n] * 2) / 2)} tbsp`) : `${v < 20 ? Math.max(1, Math.round(v)) : five(v)} g`;
  return `<section><h2>${esc(x.n)}</h2>${r ? `<dl class="path ing">${r.g.map(([n, v]) => `<div><dt>${INGN[n] || n}</dt><dd>${amt(n, v * all)}</dd></div>`).join('')}</dl>` : ''}<ol class="how">${how.map(h => `<li><p>${h}</p></li>`).join('')}</ol>${r ? video(`how to cook ${x.n} Filipino recipe`, `Watch ${x.n.toLowerCase()}`) : ''}</section>`;
}
function openIdea(x, it, m, planned) {
  const k = kcalOf(it), T = (key) => it.reduce((a, [f, g]) => a + food(f)[key] * g / 100, 0), M = MEALS[m].toLowerCase(), logged = !planned && entries(day).some(e => e.m === m);
  const cooks = it.filter(([f]) => HOW[f]), d = sheet(`<div class="stack"><div><h1 style="font-size:1.5rem">${x.n}</h1><p class="soft small">${x.min} minutes</p></div><div><div class="big"><b>${fmt(k)}</b><span>calories</span></div><p class="soft small">Protein ${fmt(T('p'))} g, carbs ${fmt(T('c'))} g, fat ${fmt(T('f'))} g</p></div>
  <section><h2>Your plate</h2><dl class="path">${it.map(([f, g]) => `<div><dt>${esc(food(f).n)}<small>${part(f, g)}</small></dt><dd>${fmt(food(f).k * g / 100)}</dd></div>`).join('')}</dl></section>
  ${planned ? `<button class="btn" id="ate">I ate this</button><button class="btn quiet" id="unplan">Remove from today</button>` : `<button class="btn" id="use">Plan this for ${M}</button><button class="btn quiet" id="ate">I already ate this</button>`}
  <section><h2>How to make it</h2><div class="cook"><span>Cooking for</span><div class="step"><button data-ppl="-1" aria-label="Fewer people">−</button><output></output><button data-ppl="1" aria-label="More people">+</button></div></div><p class="soft small">Amounts are for everyone. Then serve yourself the plate above.</p></section><div class="stack" id="rec"></div>
  ${planned ? '' : '<button class="link" id="nah" style="text-align:center">Don’t suggest this again</button>'}</div>`, x.n);
  const draw = () => { $('.cook output', d).textContent = cookFor === 1 ? '1 person' : cookFor + ' people'; $('#rec', d).innerHTML = cooks.map(([f, g]) => recipe(f, g)).join(''); }; draw();
  d.querySelectorAll('[data-ppl]').forEach(b => b.onclick = () => { cookFor = Math.max(1, Math.min(8, cookFor + +b.dataset.ppl)); draw(); });
  $('#ate', d).onclick = () => { d.close(); ateIdea(it, m); };
  const u = $('#use', d); if (u) u.onclick = () => { S.menu[day] = { ...menu(day), [m]: { i: x.i, it } }; if (!save()) return; d.close(); render(); toast(`${x.n} planned for ${M}`); };
  const r = $('#unplan', d); if (r) r.onclick = () => { delete S.menu[day][m]; save(); d.close(); render(); };
  const n = $('#nah', d); if (n) n.onclick = () => { S.nah.push(x.i); save(); openIdeas(m); toast('Hidden from your ideas'); };
}
function ateIdea(it, m) {
  const k = day, r1 = v => Math.round(v * 10) / 10, old = menu(k)[m], add = it.map(([f, g]) => { const x = food(f), s = g / 100; return { id: uid(), fid: f, n: x.n, unit: 'grams', gram: true, q: g, m, k: Math.round(x.k * s), p: r1(x.p * s), c: r1(x.c * s), f: r1(x.f * s) }; });
  S.log[k] = [...entries(k), ...add]; if (old) delete S.menu[k][m]; add.forEach(e => remember(e.fid)); stamp(k); if (!save()) return; render();
  toast(`Added ${fmt(total(add))} calories to ${MEALS[m].toLowerCase()}`, 'Undo', () => { const ids = add.map(e => e.id); S.log[k] = S.log[k].filter(e => !ids.includes(e.id)); if (old) S.menu[k] = { ...menu(k), [m]: old }; save(); render(); });
}
function planDay() { // try many combinations and keep a good one
  const es = entries(day), open = [0, 1, 2, 3].filter(m => !es.some(e => e.m === m)), T = allow(day), want = T - total(es), needP = protein() - total(es, 'p');
  if (!open.length || want < 80) { toast(aim() === 'gain' ? 'You already reached today’s target. Great job!' : 'Today’s calories are already used up. Plan again tomorrow.'); return; }
  const sh = open.reduce((a, m) => a + SHARE[m], 0), y = new Set([...entries(shift(day, -1)).map(e => e.fid)]); let best = null;
  const roll = () => { best = null; for (let n = 0; n < 250; n++) { const used = new Set(), pick = {}; let k = 0, p = 0, pen = 0; for (const m of open) { const o = options(m).filter(x => !used.has(x.i)); if (!o.length) continue; const x = o[Math.floor(Math.random() * o.length)], it = fit(x, Math.max(m === 3 ? 80 : 200, want * SHARE[m] / sh)); used.add(x.i); pick[m] = { i: x.i, it }; k += kcalOf(it); p += protOf(it); if (x.m === 1 && y.has(x.it[0][0])) pen += 60; }
    if (pick[1] && pick[2] && idea(pick[1].i).tags.some(t => ['chicken', 'fish', 'meat', 'veg'].includes(t) && idea(pick[2].i).tags.includes(t))) pen += 40;
    const sc = Math.abs(k - want) + Math.max(0, needP - p) * 6 + pen + Math.random() * 40; if (!best || sc < best.sc) best = { sc, pick, k, p }; } };
  roll(); const d = sheet('', 'Plan my day');
  const draw = () => {
    d.innerHTML = `<div class="stack"><div><h1 style="font-size:1.5rem">${es.length ? 'The rest of your day' : 'Your day, planned'}</h1><p class="soft">${fmt(best.k)} calories${es.length ? ` on top of the ${fmt(total(es))} you’ve eaten` : ''}, with ${fmt(best.p)} g of protein. Your target is ${fmt(T)}.</p></div>
    <div>${open.filter(m => best.pick[m]).map(m => { const p = best.pick[m]; return `<button class="row" data-pm="${m}"><span><small>${MEALS[m]}</small>${idea(p.i).n}<small>${p.it.map(([f, g]) => `${food(f).n.split(',')[0].toLowerCase()} ${g} g`).join(', ')}</small></span><b>${fmt(kcalOf(p.it))}</b></button>`; }).join('')}</div>
    <button class="btn" id="use">Use this plan</button><button class="btn quiet" id="again">${ic('refresh')} Show me another</button></div>`;
    $('#again', d).onclick = () => { roll(); draw(); d.scrollTop = 0; }; $('#use', d).onclick = () => { S.menu[day] = { ...menu(day), ...best.pick }; if (!save()) return; d.close(); render(); toast('Your meals are planned. Tick each one after you eat'); };
    d.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { const m = +b.dataset.pm; openIdea(idea(best.pick[m].i), best.pick[m].it, m); });
  }; draw();
}
function mealExtras(m, es) { // shown under each meal on Today
  const p = menu(day)[m]; if (p && idea(p.i)) return `<div class="mrow plan"><button class="mopen" data-plan="${m}">${ic('chef-hat', 'chip')}<span>${idea(p.i).n}<small>Planned, ${fmt(kcalOf(p.it))} calories. Tap for the recipe</small></span></button><button class="tick" data-ate="${m}" aria-label="I ate ${idea(p.i).n}">${ic('check')}</button></div>`;
  return es.length || day !== today() ? '' : `<button class="idea" data-ideas="${m}">${ic('bulb')}Ideas for about ${fmt(budget(day, m))} calories</button>`;
}
const mealsHead = () => day !== today() ? '' : `<section class="meal mealhead"><header>${ic('chef-hat')}<h2>Meals</h2>${[0, 1, 2].some(m => !entries(day).some(e => e.m === m)) ? '<button class="idea" data-planday>' + ic('bulb') + 'Plan my day</button>' : ''}</header></section>`;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if (t.ideas) openIdeas(+t.ideas); else if (t.planday !== undefined) planDay();
  else if (t.plan) { const p = menu(day)[t.plan]; if (p) openIdea(idea(p.i), p.it, +t.plan, true); }
  else if (t.ate) { const p = menu(day)[t.ate]; if (p) ateIdea(p.it, +t.ate); }
});
