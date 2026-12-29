'use strict';
/* ---------- daily quests ---------- */
const protein = () => five(1.2 * S.profile.kg);
const EVENING = 18; // food is judged after dinner, not in the middle of the day
function quests(k) { // the three daily quests. d = finished now, ok = finished or already rewarded
  const es = entries(k), pl = planFor(k), can = allow(k), ate = total(es), got = moved(k), now = k === today(), m = aimOn(k), need = needOn(k), w = S.water[k] || 0, min = doneList(k).reduce((a, e) => a + e.min, 0), rest = !need && m === 'lose' && !!S.move;
  const late = !now || new Date().getHours() >= EVENING || es.some(e => e.m === 2), lo = m === 'gain' ? can * .95 : m === 'lose' ? enough(pl.target, m) : Math.min(can * .9, pl.target), hi = m === 'gain' ? Infinity : can * (m === 'lose' ? 1.02 : 1.1), inr = ate >= lo && ate <= hi, plan0 = planned(k).filter(e => EX[e.x].met).map(e => `${EX[e.x].n} ${e.min} min`).join(', ');
  const q = [need ? { id: 'burn', name: 'Exercise', i: 'flame', t: `Exercise: burn ${fmt(need)} calories`, s: got >= need * .95 ? `${fmt(got)} burned 🎉` : got ? `${fmt(got)} so far, ${fmt(need - got)} to go` : plan0, short: `${fmt(got)} of ${fmt(need)}`, p: got / need, d: got >= need * .95, a: 'pick' }
    : { id: 'burn', name: rest ? 'Rest day' : 'Exercise', i: rest ? 'stretching' : 'activity', t: rest ? 'Rest day: stretch for 10 minutes' : 'Exercise for 10 minutes', s: min >= 10 ? `${min} minutes done 🎉` : m === 'gain' ? 'A little helps you build muscle' : rest ? 'Easy movement counts too' : 'Any exercise counts', short: `${min} of 10 min`, p: min / 10, d: min >= 10, a: 'pick' },
    { id: 'water', name: 'Water', i: 'droplet', t: 'Drink 8 glasses of water', s: `${w} of 8`, short: `${w} of 8 glasses`, p: w / 8, d: w >= 8, a: 'water' },
    { id: 'food', name: 'Eat well', i: 'tools-kitchen-2', t: m === 'gain' ? `Eat ${fmt(can)} calories or more` : m === 'lose' ? `Stay within ${fmt(can)} calories` : `Eat about ${fmt(can)} calories`, s: ate > hi ? `${fmt(ate)} eaten, over for today. Tomorrow is a fresh start.` : ate >= lo ? late || m === 'gain' ? m === 'lose' && ate <= can ? `${fmt(ate)} eaten, under your target. Well done!` : `${fmt(ate)} eaten, right where you want to be` : `${fmt(ate)} eaten, on track. Checks off after dinner or 6 PM` : `${fmt(ate)} eaten. ${m === 'gain' ? `${fmt(can - ate)} to go` : `Log ${fmt(lo - ate)} more to finish. Very low days aren’t healthy`}`, short: `${fmt(ate)} of ${fmt(can)}`, p: ate / lo, d: inr && (m === 'gain' || late), tip: ate > hi ? 'You’re over target, but tomorrow is a fresh start.' : ate >= lo ? 'You’re under target! This checks off after dinner or 6 PM.' : ate ? `Eat ${fmt(lo - ate)} more to finish today’s food quest.` : '' }];
  const had = paid(k); return q.map(x => ({ ...x, had: had.includes(x.id), ok: x.d || had.includes(x.id) }));
}
function weighQuest(k = today()) { // once a week, separate from the daily three
  const last = Object.keys(S.weights).filter(d => d <= k).sort().pop(), ago = last ? daysBetween(last, k) : 99; return { id: 'weigh', i: 'scale', t: 'Weekly weigh-in', s: ago < 7 ? `${S.weights[last]} kg logged ${ago ? days(ago) + ' ago' : 'today'}` : 'Best in the morning', p: ago < 7 ? 1 : 0, ok: ago < 7, a: 'weigh', week: 1 };
}
const questRow = q => `<div class="mrow quest ${q.ok ? 'done' : ''}"><button class="mopen" data-quest="${q.a || 'food'}">${ic(q.i, 'chip')}<span>${q.t}<small>${q.s}${q.had && !q.d && !plain() ? ' You keep today’s FitCoins.' : ''}</small><i class="qbar"><i style="width:${q.ok ? 100 : Math.min(100, Math.round(q.p * 100))}%"></i></i></span></button>${q.week || plain() ? '' : `<span class="pay ${q.ok ? 'on' : ''}">+${PAY}</span>`}${q.a === 'water' && !q.ok ? `<button class="plus" data-quest="water" aria-label="Add a glass of water">+1</button>` : `<span class="tick" role="img" aria-label="${q.ok ? 'Done' : 'Not done yet'}">${ic('check')}</span>`}</div>`;
function goalLine() { const g = S.goal, sl = slip(); return g && sl && sl.late <= Math.max(4, sl.left * .03) ? `<p class="soft small ontrack">Big goal: on track for ${goalKg(g)} kg by ${longDate(g.due)}</p>` : ''; }
function questStrip() { // the exercise streak badge
  const sk = streak(), bd = badgeAt(sk.n);
  return `${sk.n ? `<button class="goalrow strip streak" data-tab="goal"><span class="medal sm" aria-hidden="true">${bd[1]}</span><span>${bd[2]}: ${days(sk.n)} in a row<small>${sk.hit ? 'Done for today. See you tomorrow!' : 'Exercise today to keep your streak'}</small></span>${ic('chevron-right')}</button>` : ''}${goalLine()}`;
}
function steps() { // the big goal, one kilo at a time
  const g = S.goal, p = S.profile; if (!g || g.done) return []; const to = goalKg(g), jump = Math.abs(g.from - to) > 12 ? 2 : 1, out = []; if (g.up) for (let k = Math.floor(g.from) + jump; k < to - .05; k += jump) out.push(k); else for (let k = Math.ceil(g.from) - jump; k > to + .05; k -= jump) if (k < g.from) out.push(k); out.push(to);
  const path = track(p, ahead(g), to, plan(p).target, S.move); return out.map(kg => { const i = path ? path.findIndex(x => g.up ? x >= kg - .001 : x <= kg + .001) : -1; return { kg, d: g.up ? p.kg >= kg - .05 : p.kg <= kg + .05, on: i >= 0 ? shift(today(), i) : null }; });
}
function viewGoal() {
  const k = today(), q = quests(k), n = q.filter(x => x.ok).length, w = Object.entries(S.weights).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 8), st = steps(), nx = st.find(s => !s.d), fd = fullDays();
  return `<div class="pad set"><div><p class="soft">${dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1>Today’s quests</h1><p class="soft">${n}/3 completed.${n === 3 ? ` All done! Today’s sticker: ${stickerFor(k)}.` : plain() ? ' Finish all three for today’s sticker.' : ' Finish all three for a bonus.'}${fd ? ` ${days(fd)} completed so far.` : ''}</p></p></div>
  <div class="today q3">${q.map(questRow).join('')}${plain() ? '' : `<div class="mrow bonus ${n === 3 ? 'on' : ''}"><span>All three done</span><span class="pay ${n === 3 ? 'on' : ''}">+${BONUS} bonus</span></div>`}</div>
  ${plain() ? '' : `<button class="petrow" data-do="pet">${petArt({ happy: n === 3 })}<span><b>${esc(petName())}</b><small>${S.game.pet ? 'See your pet and the shop' : 'Tap to hatch it'}</small></span>${coin(coins())}</button>`}
  <section><h2>This week</h2><div>${questRow(weighQuest())}</div></section>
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
  ${sel ? `<div class="caldet c-${sel.s}" role="status"><p><strong>${MARK[sel.s][0]} ${dparse(calD).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}: ${MARK[sel.s][1].toLowerCase()}</strong></p><p>${markText(sel)}</p>${paid(calD).length ? `<p>${paid(calD).includes('all') ? `All 3 quests done, sticker ${stickerFor(calD)} earned.` : `${paid(calD).length} of 3 quests done.`}</p>` : ''}<p>${sel.need ? sel.ex ? `Exercise done: ${fmt(sel.got)} of ${fmt(sel.need)} calories burned.` : sel.got ? `Exercise partly done: ${fmt(sel.got)} of ${fmt(sel.need)} calories burned.` : `No exercise logged. You needed ${fmt(sel.need)} calories.` : sel.got ? `You burned ${fmt(sel.got)} calories with exercise.` : 'No exercise was needed.'}</p><button class="link" data-day="${calD}">Open this day</button></div>` : '<p class="soft small">Tap a day to see what happened.</p>'}</div>
  <dl class="legend"><div><dt>🚀</dt><dd><strong>Great day.</strong> Food on target, and exercise done or a planned rest day.</dd></div><div><dt>🔥</dt><dd><strong>Good day.</strong> It means ${rule}.</dd></div><div><dt>🟡</dt><dd><strong>Close.</strong> Just missed the target.</dd></div><div><dt>❌</dt><dd><strong>Missed.</strong> ${m === 'gain' ? 'Well under your target.' : m === 'lose' ? 'More than 10% over your target.' : 'Far from your target.'}</dd></div><div><dt>📝</dt><dd><strong>Not enough logged.</strong> A meal may be missing. It doesn’t count against you.</dd></div></dl></section>`;
}
let winT;
function checkWins() { // reward each finished quest once, then celebrate
  clearTimeout(winT); winT = setTimeout(() => {
    if (!S.profile || document.querySelector('dialog[open]')) return; if (eggTime()) { openEgg(); return; } if (secondEgg() && !secondSeen && !eggSeen && !self.DEMO) { openSecond(); return; } const y = shift(today(), -1), late = award(y, quests(y)), ym = dayMark(y), yw = S.wins[y] || []; // yesterday, now that it's over
    if (late) { save(); render(); }
    if (isGood(ym.s) && !yw.includes('good')) {
      S.wins[y] = [...yw, 'good']; save(); const run = (() => { let n = 0; for (let d = y; isGood(dayMark(d).s); d = shift(d, -1)) n++; return n; })();
      const d = sheet(`<div class="stack win"><div class="stamp emo hot" aria-hidden="true">${MARK[ym.s][0]}</div><h1>Yesterday was a ${ym.s === 'best' ? 'great' : 'good'} day!</h1><p>${markText(ym)} ${ym.did}</p>${late ? plain() ? `<p>You also finished ${late.all ? 'all your quests' : 'your quest'}.</p>` : `<p><strong>+${late.got} FitCoins</strong> for finishing ${late.all ? 'all your quests' : 'your quest'}.</p>` : ''}${run > 1 ? `<p><strong>${run} good days in a row.</strong> Keep it going!</p>` : ''}<button class="btn" id="ok">Let’s do it again</button></div>`, 'Good day'); $('#ok', d).onclick = () => d.close(); confetti(d); return;
    }
    if (late && !plain()) toast(`+${late.got} FitCoins from yesterday’s quests`);
    const k = today(), a = award(k, quests(k)), had = S.wins[k] || [], wq = weighQuest(k), weighed = !!S.weights[k] && !had.includes('weigh'), sk = streak(), bi = BADGES.findIndex(b => b[0] === sk.n), bw = 'badge' + 'abcdefg'[bi], won = bi >= 0 && sk.hit && !had.includes(bw) ? BADGES[bi] : null; if (!a && !won && !weighed) return;
    S.wins[k] = [...had, ...(weighed ? ['weigh'] : []), ...(won ? [bw] : [])]; save(); render();
    if (navigator.vibrate) try { navigator.vibrate(a && a.all ? [80, 60, 80, 60, 200] : 60); } catch (e) { /* optional */ }
    if (a && a.all) party(k, won ? `New badge: ${won[1]} ${won[2]}.` : '', a.hit);
    else if (won && bi > 0) { const d = sheet(`<div class="stack win"><div class="stamp emo" aria-hidden="true">${won[1]}</div><h1>New badge: ${won[2]}!</h1><p>You’ve exercised ${days(won[0])} in a row.</p>${BADGES[bi + 1] ? `<p class="soft">Next: ${BADGES[bi + 1][1]} ${BADGES[bi + 1][2]} at ${BADGES[bi + 1][0]} days.</p>` : ''}<button class="btn" id="ok">Keep going!</button></div>`, 'New badge'); $('#ok', d).onclick = () => d.close(); confetti(d); }
    else if (a) { confetti(); const ex = a.neu.includes('burn') && moved(k) && earned(k) ? ` You can eat ${fmt(earned(k))} more today.` : ''; toast(`${plain() ? '🎉' : `+${a.got} FitCoins!`} ${a.neu.map(id => ({ burn: 'Exercise', water: 'Water', food: 'Eating well' })[id]).join(' and ')} done.${won ? ` ${won[1]} First badge earned!` : ex}`); }
    else if (won) toast(`${won[1]} First badge earned: ${won[2]}!`); else toast('Weigh-in done for this week 🎉');
  }, 450);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-quest]'); if (!b) return; const a = b.dataset.quest;
  if (a === 'pick') openAdd(today()); else if (a === 'weigh') openWeigh(); else if (a === 'food') openSearch(guessMeal());
  else if (a === 'water') { const k = today(); if ((S.water[k] || 0) >= 8) return; S.water[k] = (S.water[k] || 0) + 1; save(); render(); react('eat'); if (S.water[k] < 8) toast(`💧 ${S.water[k]} of 8 glasses`, 'Undo', () => { S.water[k] = Math.max(0, (S.water[k] || 0) - 1); save(); render(); }); }
});
