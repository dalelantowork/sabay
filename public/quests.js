'use strict';
/* ---------- daily quests ---------- */
const protein = () => five(1.2 * S.profile.kg);
function quests(k) {
  const es = entries(k), ate = total(es), goal = ask(k), got = moved(k), main = [0, 1, 2].filter(m => es.some(e => e.m === m)).length, w = S.water[k] || 0, now = k === today();
  const can = allow(k), up = S.goal && S.goal.up && !S.goal.done, lo = can * (1 - (up ? .05 : RANGE)), hi = can * (1 + (up ? .15 : RANGE)), inr = ate >= lo && ate <= hi, last = Object.keys(S.weights).filter(d => d < k).sort().pop();
  const q = [];
  if (goal) q.push({ id: 'burn', i: 'flame', t: `Exercise: burn ${fmt(goal)} calories`, s: got >= goal * .95 ? `${fmt(got)} burned 🎉` : got ? `${fmt(got)} so far, ${fmt(goal - got)} to go` : dayBook(k).extra ? `${fmt(dayBook(k).need)} for today, ${fmt(dayBook(k).extra)} catch-up` : planned(k).filter(e => EX[e.x].met).map(e => `${EX[e.x].n} ${e.min} min`).join(', '), p: got / goal, d: got >= goal * .95, a: 'pick' });
  else { const min = doneList(k).filter(e => !S.move || EX[e.x].met || e.x === 'stretch').reduce((a, e) => a + e.min, 0); q.push({ id: 'burn', i: S.move ? 'stretching' : 'activity', t: S.move ? 'Rest day: stretch 10 minutes' : 'Exercise for 10 minutes', s: min >= 10 ? `${min} minutes done 🎉` : 'Any exercise counts', p: min / 10, d: min >= 10, a: 'pick' }); }
  q.push({ id: 'food', i: 'tools-kitchen-2', t: `Eat about ${fmt(can)} calories`, s: ate > hi ? 'Over for today. Tomorrow is a fresh start.' : inr ? main === 3 || !now ? `${fmt(ate)} eaten, right on target` : `${fmt(ate)} eaten. Log all 3 meals to finish` : `${fmt(ate)} eaten. Reach at least ${fmt(lo)}`, p: ate / lo, d: inr && (main === 3 || !now) });
  q.push({ id: 'meals', i: 'sun', t: 'Log 3 meals', s: main === 3 ? 'Breakfast, lunch and dinner logged' : `${main} of 3 logged`, p: main / 3, d: main === 3 });
  q.push({ id: 'water', i: 'droplet', t: 'Drink 8 glasses of water', s: `${w} of 8`, p: w / 8, d: w >= 8, a: 'water' });
  if (S.goal && (!last || daysBetween(last, k) >= 7)) q.push({ id: 'weigh', i: 'scale', t: 'Weekly weigh-in', s: S.weights[k] ? `${S.weights[k]} kg logged` : 'Best in the morning', p: S.weights[k] ? 1 : 0, d: !!S.weights[k], a: 'weigh' });
  return q;
}
const questRow = q => `<div class="mrow quest ${q.d ? 'done' : ''}"><button class="mopen" data-quest="${q.a || 'food'}">${ic(q.i, 'chip')}<span>${q.t}<small>${q.s}</small><i class="qbar"><i style="width:${Math.min(100, Math.round(q.p * 100))}%"></i></i></span></button>${q.a === 'water' && !q.d ? `<button class="plus" data-quest="water" aria-label="Add a glass of water">+1</button>` : `<span class="tick" role="img" aria-label="${q.d ? 'Done' : 'Not done yet'}">${ic('check')}</span>`}</div>`;
function questStrip() {
  const q = quests(today()), n = q.filter(x => x.d).length, nx = q.find(x => !x.d), sl = slip(), g = S.goal;
  const sk = streak(), bd = badgeAt(sk.n);
  return `${sk.n ? `<button class="goalrow strip streak" data-tab="goal"><span class="medal sm" aria-hidden="true">${bd[1]}</span><span>${bd[2]}: ${days(sk.n)} in a row<small>${sk.hit ? 'Done for today. See you tomorrow!' : 'Exercise today to keep your streak'}</small></span>${ic('chevron-right')}</button>` : ''}<button class="goalrow strip" data-tab="goal">${n === q.length ? ic('trophy', 'chip warm') : ic('target', 'chip')}<span>${n === q.length ? 'All quests done today!' : `Today’s quests: ${n} of ${q.length}`}<small>${nx ? 'Next: ' + nx.t.charAt(0).toLowerCase() + nx.t.slice(1) : 'Perfect day. See you tomorrow.'}</small><i class="dots">${q.map(x => `<i class="${x.d ? 'on' : ''}"></i>`).join('')}</i></span>${ic('chevron-right')}</button>${g && sl && sl.late <= Math.max(4, sl.left * .03) ? `<p class="soft small ontrack">Big goal: on track for ${goalKg(g)} kg by ${longDate(g.due)}</p>` : ''}`;
}
const perfect = () => Object.values(S.wins).filter(w => w.includes('all')).length;
function steps() { // the big goal, one kilo at a time
  const g = S.goal, p = S.profile; if (!g || g.done) return []; const to = goalKg(g), jump = Math.abs(g.from - to) > 12 ? 2 : 1, out = []; if (g.up) for (let k = Math.floor(g.from) + jump; k < to - .05; k += jump) out.push(k); else for (let k = Math.ceil(g.from) - jump; k > to + .05; k -= jump) if (k < g.from) out.push(k); out.push(to);
  const path = track(p, ahead(g), to, plan(p).target, S.move); return out.map(kg => { const i = path ? path.findIndex(x => g.up ? x >= kg - .001 : x <= kg + .001) : -1; return { kg, d: g.up ? p.kg >= kg - .05 : p.kg <= kg + .05, on: i >= 0 ? shift(today(), i) : null }; });
}
function viewGoal() {
  const k = today(), q = quests(k), n = q.filter(x => x.d).length, w = Object.entries(S.weights).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8), st = steps(), nx = st.find(s => !s.d), pf = perfect();
  return `<div class="pad set"><div><p class="soft">${dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>Today’s quests</h1><p class="soft">${n === q.length ? 'All done. Perfect day!' : `${n} of ${q.length} done.`}${pf ? ` Perfect days so far: ${pf}.` : ''}</p></div>
  <div class="today">${q.map(questRow).join('')}</div>
  ${badgeCard()}
  <section class="super"><h2>Your big goal</h2>${goalCard() || '<p class="soft">Goal weights are for adults. Your target keeps your weight steady.</p>'}</section>
  ${st.length > 1 && !reached(S.goal, S.profile) ? `<section><h2>One kilo at a time</h2><p class="soft small">${nx ? `Next up: ${nx.kg} kg${nx.on ? `, about ${longDate(nx.on)}` : ''}` : ''}</p><ol class="miles">${st.map(s => `<li class="${s.d ? 'done' : s === nx ? 'next' : ''}">${ic(s.d ? 'check' : s.kg === goalKg(S.goal) ? 'trophy' : 'flag')}<span>${s.kg} kg</span><small>${s.d ? 'Reached' : s.on ? longDate(s.on) : ''}</small></li>`).join('')}</ol></section>` : ''}
  ${S.goal && !S.goal.done && !reached(S.goal, S.profile) ? '<button class="btn quiet" data-do="goal">Change goal or exercise</button>' : ''}
  <section><h2>Weight log</h2>${w.length ? `<dl class="path">${w.map(([d, v]) => `<div><dt>${longDate(d)}</dt><dd>${v} kg</dd></div>`).join('')}</dl>` : '<p class="soft">Log your weight about once a week to see it here.</p>'}</section>
  ${calendar()}</div>`;
}
/* ---------- calendar of good and missed days ---------- */
let calM = null, calD = null;
function calendar() {
  calM ??= today().slice(0, 8) + '01'; const first = dparse(calM), len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), t = today(), n = { good: 0, best: 0, near: 0, miss: 0, few: 0 }, oldest = [...Object.keys(S.log).filter(k => S.log[k].length), t].sort()[0].slice(0, 7);
  let cells = '<i></i>'.repeat(first.getDay());
  for (let i = 1; i <= len; i++) {
    const k = calM.slice(0, 8) + pad(i); if (k > t) { cells += `<span class="future">${i}</span>`; continue; } const x = dayMark(k); if (n[x.s] !== undefined) n[x.s]++;
    cells += `<button data-cal="${k}" class="c-${x.s}${k === t ? ' now' : ''}" aria-pressed="${k === calD}" aria-label="${longDate(k)}, ${MARK[x.s][1]}"><b>${i}</b><em aria-hidden="true">${MARK[x.s][0]}</em></button>`;
  }
  const sel = calD && dayMark(calD), done = n.good + n.best, tot = done + n.near + n.miss, m = aim(), rule = m === 'lose' ? 'you ate your target or less, without skipping meals' : m === 'gain' ? 'you reached your target or ate more' : 'you ate close to your target';
  return `<section id="cal"><h2>Your days</h2><div class="calbox"><div class="date"><button data-cal="-" aria-label="Previous month" ${calM.slice(0, 7) <= oldest ? 'disabled' : ''}>${ic('chevron-left')}</button><h3>${first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3><button data-cal="+" aria-label="Next month" ${calM.slice(0, 7) >= t.slice(0, 7) ? 'disabled' : ''}>${ic('chevron-right')}</button></div>
  <div class="cal"><small>S</small><small>M</small><small>T</small><small>W</small><small>T</small><small>F</small><small>S</small>${cells}</div>
  <p class="calsum">${tot ? `<strong>${done} good day${done === 1 ? '' : 's'}</strong> out of ${tot} this month${done === tot && tot > 2 ? '. Amazing! 🎉' : ''}` : 'Log your meals and your good days will show up here.'}</p>
  ${sel ? `<div class="caldet c-${sel.s}" role="status"><p><strong>${MARK[sel.s][0]} ${dparse(calD).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}: ${MARK[sel.s][1].toLowerCase()}</strong></p><p>${markText(sel)}</p><p>${sel.need ? sel.ex ? `Exercise done: ${fmt(sel.got)} of ${fmt(sel.need)} calories burned.` : sel.got ? `Exercise partly done: ${fmt(sel.got)} of ${fmt(sel.need)} calories burned.` : `No exercise logged. You needed ${fmt(sel.need)} calories.` : sel.got ? `You burned ${fmt(sel.got)} calories with exercise.` : 'No exercise was needed.'}</p><button class="link" data-day="${calD}">Open this day</button></div>` : '<p class="soft small">Tap a day to see what happened.</p>'}</div>
  <dl class="legend"><div><dt>🚀</dt><dd><strong>Great day.</strong> Food on target, and exercise done or a planned rest day.</dd></div><div><dt>🔥</dt><dd><strong>Good day.</strong> It means ${rule}.</dd></div><div><dt>🟡</dt><dd><strong>Close.</strong> Just missed the target.</dd></div><div><dt>❌</dt><dd><strong>Missed.</strong> ${m === 'gain' ? 'Well under your target.' : m === 'lose' ? 'More than 10% over your target.' : 'Far from your target.'}</dd></div><div><dt>📝</dt><dd><strong>Not enough logged.</strong> A meal may be missing. It doesn’t count against you.</dd></div></dl></section>`;
}
let winT;
function checkWins() { // celebrate each quest once
  clearTimeout(winT); winT = setTimeout(() => {
    if (!S.profile || document.querySelector('dialog[open]')) return; const y = shift(today(), -1), ym = dayMark(y), yw = S.wins[y] || [];
    if (isGood(ym.s) && !yw.includes('good')) { // the day is over, so it counts
      S.wins[y] = [...yw, 'good']; save(); const run = (() => { let n = 0; for (let d = y; isGood(dayMark(d).s); d = shift(d, -1)) n++; return n; })();
      const d = sheet(`<div class="stack win"><div class="stamp emo hot" aria-hidden="true">${MARK[ym.s][0]}</div><h1>Yesterday was a ${ym.s === 'best' ? 'great' : 'good'} day!</h1><p>${markText(ym)} ${ym.did}</p>${run > 1 ? `<p><strong>${run} good days in a row.</strong> Keep it going!</p>` : ''}<button class="btn" id="ok">Let’s do it again</button></div>`, 'Good day'); $('#ok', d).onclick = () => d.close(); confetti(d); return;
    }
    const k = today(), q = quests(k), had = S.wins[k] || [], neu = q.filter(x => x.d && !had.includes(x.id)), sk = streak(), bi = BADGES.findIndex(b => b[0] === sk.n), bw = 'badge' + 'abcdefg'[bi], won = bi >= 0 && sk.hit && !had.includes(bw) ? BADGES[bi] : null; if (!neu.length && !won) return;
    const all = q.every(x => x.d) && !had.includes('all'); S.wins[k] = [...had, ...neu.map(x => x.id), ...(all ? ['all'] : []), ...(won ? [bw] : [])]; save(); render();
    if (navigator.vibrate) try { navigator.vibrate(all ? [80, 60, 80, 60, 200] : 60); } catch (e) { /* optional */ }
    if (won && bi > 0) { const d = sheet(`<div class="stack win"><div class="stamp emo" aria-hidden="true">${won[1]}</div><h1>New badge: ${won[2]}!</h1><p>You’ve exercised ${days(won[0])} in a row.${all ? ' And today is a perfect day, with every quest done.' : ''}</p>${BADGES[bi + 1] ? `<p class="soft">Next: ${BADGES[bi + 1][1]} ${BADGES[bi + 1][2]} at ${BADGES[bi + 1][0]} days.</p>` : ''}<button class="btn" id="ok">Keep going!</button></div>`, 'New badge'); $('#ok', d).onclick = () => d.close(); confetti(d); }
    else if (all) { const n = perfect(), d = sheet(`<div class="stack win"><div class="stamp">${ic('trophy')}</div><h1>Perfect day!</h1><p>You finished all ${q.length} quests${n > 1 ? `. That’s ${n} perfect days so far` : ', your first perfect day'}.</p><ul>${q.map(x => `<li>${ic('check')}${x.t}</li>`).join('')}</ul><button class="btn" id="ok">Nice!</button></div>`, 'Perfect day'); $('#ok', d).onclick = () => d.close(); confetti(d); }
    else { confetti(); const ex = neu.some(x => x.id === 'burn'); toast(won ? `${won[1]} First badge earned: ${won[2]}!` : ex && moved(k) ? `💪 Exercise done! ${earned(k) ? `You can eat ${fmt(earned(k))} more today` : 'Great job'}` : `🎉 Quest done: ${neu.map(x => x.t).join(', ')}`); }
  }, 450);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-quest]'); if (!b) return; const a = b.dataset.quest;
  if (a === 'pick') openPick(); else if (a === 'weigh') openWeigh(); else if (a === 'food') openSearch(guessMeal());
  else if (a === 'water') { const k = today(); if ((S.water[k] || 0) >= 8) return; S.water[k] = (S.water[k] || 0) + 1; save(); render(); }
});
