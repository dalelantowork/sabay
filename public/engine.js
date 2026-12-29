/* Reads a meal typed in plain words and works out the calories from the food list. Same words, same answer, every time.
   The phone and the server both use this file. Anything it isn't sure about is left for the AI. */
self.ENGINE = (() => {
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const IRR = { adobong: 'adobo', sinigan: 'sinigang', eggs: 'egg', itlogs: 'itlog', chix: 'chicken', chiken: 'chicken', chikn: 'chicken', prito: 'pritong', kalderetang: 'kaldereta', caldereta: 'kaldereta', calderetang: 'kaldereta', menudong: 'menudo', nilagang: 'nilaga', tinolang: 'tinola', paksiw: 'paksiw', lumpiang: 'lumpia', pandesals: 'pandesal', potatoes: 'potato', tomatoes: 'tomato', mangoes: 'mango' };
  const one = w => IRR[w] || (w.length > 3 && /[^sui]s$/.test(w) ? IRR[w.slice(0, -1)] || w.replace(/(ch|sh|x)es$/, '$1').replace(/s$/, '') : w);
  const GLUE = new Set('na ng sa ni of the nang and with'.split(' '));
  const key = ws => ws.filter(w => !GLUE.has(w)).map(one).sort().join(' ');
  const NUM = { a: 1, an: 1, one: 1, isa: 1, isang: 1, two: 2, dalawa: 2, dalawang: 2, three: 3, tatlo: 3, tatlong: 3, four: 4, apat: 4, five: 5, lima: 5, limang: 5, six: 6, anim: 6, seven: 7, pito: 7, pitong: 7, eight: 8, walo: 8, walong: 8, nine: 9, siyam: 9, ten: 10, sampu: 10, sampung: 10, dozen: 12, half: .5, kalahati: .5, kalahating: .5, quarter: .25, couple: 2, double: 2 };
  const UNIT = {}; Object.entries({ cup: 'cup cups tasa tasang takal', bowl: 'bowl bowls mangkok mangkong', plate: 'plate plates plato platong pinggan', serving: 'serving servings portion portions sandok', piece: 'piece pieces pc pcs piraso pirasong pirasos', slice: 'slice slices hiwa hiwang', glass: 'glass glasses baso basong', can: 'can cans lata latang', bottle: 'bottle bottles bote boteng', pack: 'pack packs packet packets pakete paketeng sachet sachets balot supot bag bags', stick: 'stick sticks tuhog skewer skewers', order: 'order orders', tbsp: 'tbsp tablespoon tablespoons kutsara kutsarang', tsp: 'tsp teaspoon teaspoons kutsarita kutsaritang', mug: 'mug mugs', scoop: 'scoop scoops', cone: 'cone cones', whole: 'whole buo buong', handful: 'handful dakot' }).forEach(([u, l]) => l.split(' ').forEach(w => { UNIT[w] = u; }));
  const SIZE = { small: .7, maliit: .7, mini: .6, little: .7, medium: 1, regular: 1, normal: 1, large: 1.35, big: 1.35, malaki: 1.35, malaking: 1.35, jumbo: 1.5, huge: 1.5 };
  const SKIP = new Set('i ate had have eat eating my some about around approximately approx maybe probably roughly just only also then more or less total of the na ng sa ang mga ko po lang kumain ako kinain ni for breakfast lunch dinner merienda snack snacks today earlier each delicious yummy hot cold fresh homemade home cooked leftover plain spicy cooked filipino style pinoy is was it this that kasama may ulam extra very really tapos'.split(' '));
  const NOT = new Set('no without walang wala minus except hold'.split(' '));
  const WEIGHT = { g: 1, gram: 1, grams: 1, gm: 1, gms: 1, grm: 1, kg: 1000, kilo: 1000, kilos: 1000, ml: 1, l: 1000, liter: 1000, litre: 1000, oz: 28.35, ounce: 28.35, ounces: 28.35, lb: 453.6, lbs: 453.6 };

  // "no mayo", "walang itlog": what the word means in a recipe
  const LEAVE = {}; Object.entries({ mayo: 'mayo mayonnaise mayonaise mayonnaisse', egg: 'egg itlog', potato: 'potato patatas', carrot: 'carrot', onion: 'onion sibuyas', garlic: 'garlic bawang', 'pliver lspread': 'liver atay', oil: 'oil mantika', 'sugar brown': 'sugar asukal', cheese: 'cheese keso', hotdog: 'hotdog', raisin: 'raisin pasas', tomato: 'tomato kamatis', coco: 'gata coconut', pb: 'peanut mani', soy: 'soy toyo', eggplant: 'eggplant talong', okra: 'okra', squash: 'squash kalabasa', ampalaya: 'ampalaya', beans: 'sitaw', radish: 'radish labanos', kang: 'kangkong', rice: 'rice kanin', butter: 'butter', 'milk cmilk': 'milk gatas', shrimp: 'shrimp hipon', calamansi: 'calamansi', bell: 'pepper', '': 'chili sili chicharon' }).forEach(([k, v]) => v.split(' ').forEach(w => { LEAVE[w] = LEAVE[one(w)] = k ? k.split(' ') : ['']; }));
  const SIDE = { egg: ['friedegg', 'boiledegg', 'egg', 'scrambled'], rice: ['rice', 'sinangag', 'brownrice'] }; // the same words in a set meal such as tapsilog
  function leaveOut(parts) { // moves "without egg" from the leftover words to p.no, but only when we know exactly what it changes
    for (let n = 0; n < parts.length; n++) {
      const p = parts[n], at = p.extra.findIndex(w => NOT.has(w)); if (at < 0 || !(p.combo || (p.id && self.REC[p.id]))) continue;
      const ws = p.extra.slice(at).filter(w => !NOT.has(w) && w !== 'or' && !GLUE.has(w)); if (!ws.length || !ws.every(w => LEAVE[one(w)])) continue; const no = ws.map(one);
      for (let q; (q = parts[n + 1]) && q.joined && q.q === undefined && !q.unit && q.grams === undefined && (q.raw ? q.extra.length === 1 : !q.extra.length);) { const w = one(q.text.trim()); if (!LEAVE[w] || w === 'rice' || w === 'kanin') break; no.push(w); parts.splice(n + 1, 1); } // "without egg and mayo"
      p.no = [...new Set(no)]; p.extra = p.extra.slice(0, at);
    }
    return parts;
  }
  function less(f, no) { // the same dish with those ingredients taken out of the recipe
    let left = 1; const v = [f.k, f.p, f.c, f.f]; for (const [i, share] of self.REC[f.i].g) if (no.some(w => LEAVE[w].includes(i)) && left - share > .3) { left -= share; self.RAW[i].forEach((x, m) => { v[m] -= x * share; }); }
    const [k, p, c, t] = v.map(x => Math.max(0, x / left)); return { ...f, n: `${f.n}, no ${no.join(' or ')}`, k: Math.round(k), p: +p.toFixed(1), c: +c.toFixed(1), f: +t.toFixed(1) };
  }

  let foods, byKey, words, longest, real;
  function build() {
    if (foods) return; foods = new Map(); byKey = new Map(); words = new Set(); longest = 1; for (const f of self.FOODS) foods.set(f.i, f);
    const put = (p, v) => { const ws = norm(p).split(' ').filter(w => !GLUE.has(w)), k = key(ws); if (!byKey.has(k)) byKey.set(k, v); longest = Math.max(longest, ws.length); ws.map(one).forEach(w => words.add(w)); };
    for (const [i, ps] of Object.entries(self.ALIAS)) for (const p of ps) put(p, { id: i }); for (const p of Object.keys(self.COMBO)) put(p, { combo: p });
    for (const f of self.FOODS) put(f.n.replace(/\(.*?\)/g, ''), { id: f.i });
  }
  function typo(w) { // one wrong, missing, extra or swapped letter
    if (w.length < 5 || words.has(w) || /\d/.test(w) || NUM[w] || UNIT[w] || SIZE[w] || SKIP.has(w) || NOT.has(w)) return w; real ??= new Set(norm(self.WIDE.map(f => f[1]).join(' ')).split(' ').flatMap(x => [x, one(x)])); if (real.has(w)) return w; let hit = null;
    for (const x of words) { if (x.length < 5 || Math.abs(x.length - w.length) > 1 || x[0] !== w[0]) continue; let i = 0; while (i < w.length && w[i] === x[i]) i++; const a = w.slice(i), b = x.slice(i); if (a.slice(1) === b.slice(1) || a.slice(1) === b || a === b.slice(1) || (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))) { if (hit && hit !== x) return w; hit = x; } } return hit || w;
  }
  // usual size when the food has no such unit in the list
  const SIZES = { Soup: { bowl: 350, cup: 240, serving: 350, order: 400, mug: 240, plate: 350 }, Noodles: { plate: 250, cup: 200, serving: 200, bowl: 300, order: 300 }, 'Rice and bread': { plate: 240, cup: 158, serving: 158, bowl: 240, order: 158 }, Ulam: { serving: 150, cup: 240, bowl: 240, plate: 200, order: 200, piece: 60 }, Vegetables: { serving: 100, cup: 150, bowl: 200, plate: 200, order: 200 }, Drinks: { glass: 240, cup: 240, mug: 240, can: 330, bottle: 350, serving: 240, pack: 240 }, Protein: { serving: 100, cup: 140 }, Fruit: { cup: 160, bowl: 200, serving: 120, slice: 80 }, Sweets: { cup: 200, bowl: 250, serving: 100, glass: 300 } };
  const COMMON = { tbsp: 15, tsp: 5, handful: 30 };
  const label = u => norm(u[0]);
  function unitOf(f, unit, learned) { // -> [label, grams of one, how sure]
    const mine = learned && learned[f.i + '|' + (unit || '')]; if (mine) return [unit || label(f.u[0]), mine, 'learned'];
    if (f.x) return ['order', 100, 'exact'];
    if (!unit) return [f.u[0][0], f.u[0][1], 'usual'];
    let u = f.u.find(x => label(x) === unit) || f.u.find(x => label(x).split(' ')[0] === unit && !/^half/.test(label(x)));
    if (!u && unit === 'piece') u = f.u.find(x => /^(egg|link|drumstick|thigh|fillet|sandwich|roll|burger|taco|slice|stick|cheek|ear|steak|sushi|half fish|small link)/.test(label(x)));
    if (!u && unit === 'cup') { const h = f.u.find(x => /^half cup/.test(label(x))); if (h) u = ['cup', h[1] * 2]; }
    if (u) return [unit, u[1], 'usual'];
    if (COMMON[unit]) return [unit, COMMON[unit], 'usual']; const s = (SIZES[f.g] || {})[unit]; if (s) return [unit, s, 'guess']; return [f.u[0][0], f.u[0][1], 'guess'];
  }

  function read(text) { // -> parts: { id | combo | raw, q, unit, grams, size }
    build(); let t = ' ' + String(text).toLowerCase().replace(/½/g, ' 1/2 ').replace(/¼/g, ' 1/4 ').replace(/¾/g, ' 3/4 ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`]/g, '') + ' ';
    t = t.replace(/(\d+)\s+(\d)\s*\/\s*(\d+)/g, (m, a, b, c) => +c ? String(+a + b / c) : m).replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => +b ? String(+(a / b).toFixed(3)) : m)
      .replace(/3\s*(-|n)?\s*(in|n|-)+\s*-?\s*1\b/g, ' threeinone ').replace(/\bbig\s+mac\b/g, ' bigmac ').replace(/\bc2\b/g, ' ctwo ').replace(/\b7\s*-?\s*up\b/g, ' sprite ').replace(/\bw\/\s*o\b/g, ' without ').replace(/\bw\//g, ' with ').replace(/(\d)\s*[x×]\s/g, '$1 ').replace(/\s[x×]\s*(\d)/g, ' $1 ').replace(/(\d)\.(?!\d)/g, '$1 ').replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2')
      .replace(/\b(mac|macaroni|ham|sweet|sour|burger|pork)\s+(?:and|&|n)\s+(cheese|sour|beans)\b/g, '$1 $2').replace(/\b(half|kalahating)\s+(a|an)\b/g, '.5').replace(/\bhalf\s+(cup|order|plate|bowl|serving|glass|slice|piece|can)/g, '.5 $1').replace(/\b(a|one|isang)\s+(half|dozen|couple|quarter)\b/g, '$2').replace(/\b(\d+(?:\.\d+)?|one|two|three|four|a|isang)\s+and\s+(?:a\s+)?half\b/g, (m, a) => String((+a || NUM[a] || 1) + .5));
    t = t.replace(/\b(no|without|walang|wala)\s+([a-z]+)\s+(?:or|nor|o)\s+(?:no\s+|walang\s+)?([a-z]+)/g, '$1 $2 $1 $3'); // no mayo or egg
    const toks = []; for (const seg of t.split(/[,;+&\n]|\.(?!\d)|\b(?:and|with|plus|tapos|saka|tsaka|at|may|then|topped with|kasama)\b/)) { const w = seg.replace(/[^a-z0-9.]+/g, ' ').trim().split(/\s+/).filter(x => x && x !== '.'); if (w.length) toks.push(w); }
    const out = [];
    for (const seg of toks) {
      const w = seg.map(x => /^[\d.]+$/.test(x) ? x : typo(one(x)) === one(x) ? x : typo(one(x))), here = []; let left = [], cur = {}, each = seg.includes('each');
      const use = v => { const p = { ...v, ...cur, extra: left }; cur = {}; left = []; here.push(p); return p; };
      for (let i = 0; i < w.length;) {
        const x = w[i]; let hit = 0;
        for (let n = Math.min(longest + 2, w.length - i); n > 0 && !hit; n--) { const ws = w.slice(i, i + n); if (GLUE.has(ws[0]) || GLUE.has(ws[n - 1]) || ws.some(y => /^[\d.]+$/.test(y))) continue; const v = byKey.get(key(ws)); if (v) { if (left.some(y => NOT.has(y))) { const last = here[here.length - 1] || out[out.length - 1]; if (last) last.extra = [...last.extra, 'without', ...ws]; left = left.filter(y => !NOT.has(y)); cur = {}; } else use(v); i += n; hit = 1; } }
        if (hit) continue;
        const num = /^\d*\.?\d+$/.test(x) ? +x : null, nx = w[i + 1];
        if (num !== null && WEIGHT[nx]) { const g = num * WEIGHT[nx]; if (each) cur.per = g; else cur.grams = g; i += 2; }
        else if (num !== null || (NUM[x] && !(x === 'a' && cur.q))) { const v = num ?? NUM[x]; cur.q = cur.q && (x === 'half' || x === 'dozen' || NUM[x] < 1) ? cur.q * v : v; i++; }
        else if (UNIT[x]) { cur.unit = UNIT[x]; i++; } else if (SIZE[x]) { cur.size = SIZE[x]; i++; } else { if (!SKIP.has(x)) left.push(x); i++; }
        const last = here[here.length - 1]; // "rice 2 cups", "adobo 150 g"
        if (last && i >= w.length && (!left.length || NOT.has(left[0]))) { for (const k of ['q', 'unit', 'grams', 'per', 'size']) if (cur[k] !== undefined && last[k] === undefined) last[k] = cur[k]; cur = {}; }
      }
      if (left.every(y => NOT.has(y))) left = []; // "no ulam"
      if (left.length) { if (here.length) here[here.length - 1].extra = [...here[here.length - 1].extra, ...left]; else here.push({ raw: 1, ...cur, extra: left }); }
      else if (!here.length && Object.keys(cur).length && out.length) { const last = out[out.length - 1]; for (const k of Object.keys(cur)) if (k === 'grams' || k === 'per' || last[k] === undefined) last[k] = cur[k]; } // ", maybe around 50 grams"
      here.forEach((p, n) => { p.text = seg.join(' '); if (!n && here.length === 1 && seg.length === 1) p.joined = 1; }); out.push(...here);
    }
    return leaveOut(out);
  }
  // Extra words that would change the numbers ("without egg", "flakes") mean the match isn't safe.
  const safe = p => !p.raw && !p.extra.length;
  const OFF = { f: [.06, 'official Philippine food data'], l: [.05, 'the label or menu'], u: [.06, 'USDA food data'], r: [.2, 'published recipes'], ai: [.25, 'AI recipe'] };
  const src = f => f.s === 'f' ? { kind: 'fnri', u: 'https://i.fnri.dost.gov.ph/fct/library/report/' + (self.FNRI[f.i] || '') } : { kind: f.s === 'u' ? 'usda' : f.s === 'l' ? 'label' : f.s === 'ai' ? 'ai' : 'recipe' };
  function item(f, p, learned) { // one food with its amount -> what the app shows
    const [un, per, how] = unitOf(f, p.unit, learned), q = p.q ?? 1, said = p.grams != null || p.per != null; let g = p.grams != null ? p.grams : p.per != null ? p.per * q : per * q * (f.x ? 1 : p.size && !(how === 'learned') ? sized(f, p) / per || p.size : 1);
    g = Math.max(1, Math.min(5000, Math.round(g))); const k = f.k * g / 100, a = (OFF[f.s] || OFF.r)[0], b = said || f.x ? .02 : how === 'guess' ? .25 : /bowl|serving|plate|order/.test(un) ? .2 : .1, e = Math.hypot(a, b), n = x => +x.toFixed(2);
    const base = said || f.x ? [] : per * q > 0 && /bowl|serving|plate|glass|cup|order/.test(un) && !(f.g === 'Rice and bread') ? [['Small', .7], ['Regular', 1], ['Large', 1.35]].map(([l, m]) => [l, Math.round(per * q * m)]) : [];
    return { name: f.n, amount: p.text || '', g, said, id: f.s === 'ai' ? '' : f.i, k: f.k, p: f.p, c: f.c, f: f.f, ...(f.x ? { x: 1 } : {}), lo: Math.round(k * (1 - e)), hi: Math.round(k * (1 + e)), why: said ? 'You gave the weight' : f.x ? `${n(q)} order${q === 1 ? '' : 's'}` : `${n(q)} × ${un.replace(/^\d+ /, '')}, ${Math.round(g / q)} g each${how === 'learned' ? ' (learned from your past meals)' : ''}`, src: f.src || src(f), ref: f.i, sizes: base, unit: p.unit || '', q };
  }
  function sized(f, p) { const want = p.size < 1 ? 'small' : p.size > 1 ? 'large' : ''; const u = want && f.u.find(x => label(x).startsWith(want) && (!p.unit || label(x).includes(p.unit))); return u ? u[1] : unitOf(f, p.unit)[1] * p.size; }
  const expand = (p, learned) => p.combo ? self.COMBO[p.combo].filter(([i]) => !(p.no || []).some(w => (LEAVE[w] || []).some(k => (SIDE[k] || [k]).includes(i)))).map(([i, u, q]) => { const f = foods.get(i), x = f.u.find(z => label(z) === u) || f.u[0]; return { ...item(f, { q: q * (p.q ?? 1), unit: '', per: undefined, text: p.text }, learned), g: Math.round(x[1] * q * (p.q ?? 1)) }; }).map(fix) : p.no ? [{ ...item(less(foods.get(p.id), p.no), p, learned), id: '' }] : [item(foods.get(p.id), p, learned)];
  const fix = i => { const k = i.k * i.g / 100, r = i.hi / Math.max(1, (i.lo + i.hi) / 2) - 1; return { ...i, lo: Math.round(k * (1 - Math.min(.3, r || .1))), hi: Math.round(k * (1 + Math.min(.3, r || .1))), sizes: [], why: `${i.x ? '1 order' : i.g + ' g'}, part of a set meal` }; };
  return { norm, key, one, read, safe, item, expand, unitOf, food: i => { build(); return foods.get(i); }, find: p => { build(); return byKey.get(key(norm(p).split(' '))); }, words: () => { build(); return words; }, GLUE };
})();
