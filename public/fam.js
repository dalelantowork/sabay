'use strict';
/* Fit Fam: everyone with an account here, cheering each other on. It ranks quests finished in the last 30 days,
   so it's about showing up. Weight, meals and calories are never sent. */
const AWARDS = [ // icon, name, what it takes, and how far along someone is
  ['⭐', 'Perfect week', '7 days with all quests done', c => c.full / 7], ['💧', 'Water hero', '10 days of 8 glasses', c => c.water / 10], ['🥗', 'Good eater', '10 days of eating well', c => c.food / 10],
  ['⏱️', 'Mover', '1,000 minutes of exercise', c => c.mins / 1000], ['🧭', 'Explorer', '5 different exercises', c => c.kinds / 5], ['💡', 'Inventor', 'Added a new exercise', c => c.made]
];
const LEVELS = [ // for the best achievement: the one that has come furthest
  ['best', [2, 7, 14, 30, 60, 100], n => `${n} days of exercise in a row`], ['full', [1, 7, 14, 30, 60, 100], n => `${n === 1 ? '1 day' : n + ' days'} with all quests done`], ['mins', [30, 300, 1000, 3000, 6000, 12000], n => `${fmt(n)} minutes of exercise`],
  ['water', [2, 10, 20, 40, 80, 150], n => `8 glasses of water on ${n} days`], ['food', [2, 10, 20, 40, 80, 150], n => `Ate well on ${n} days`]
];
const TIER = ['', 'diamond', 'gold', 'silver', 'bronze'], GEM = ['', '💎', '💛', '🤍', '🤎'];
const myFirst = () => S.game.first || (me ? (me.name.match(/[a-z]+/i) || [me.name])[0].slice(0, 16).replace(/^./, c => c.toUpperCase()) : 'You');
function myCard() {
  const paidDays = q => Object.values(S.coins).filter(l => l.includes(q)).length, ex = Object.values(S.moves).flat().filter(e => EX[e.x] && EX[e.x].met), s = streak();
  return { first: S.game.first || '', pet: S.game.pet || '', on: S.game.on.filter(i => owned().includes(i)), full: fullDays(), streak: s.n, best: Math.max(s.best, s.n), quests: questsEver(), mins: Math.round(ex.reduce((a, e) => a + e.min, 0)), water: paidDays('water'), food: paidDays('food'), kinds: new Set(ex.map(e => e.x)).size, made: S.own.length ? 1 : 0 };
}
const badgesOf = c => { const b = badgeAt(c.best); return [...(b ? [[b[1], b[2], `${days(b[0])} of exercise in a row`]] : []), ...AWARDS.filter(a => a[3](c) >= 1)]; };
function bestOf(c) { let top = null, lv = 0; for (const [k, steps, say] of LEVELS) { const n = steps.filter(s => c[k] >= s).length, x = n ? n + Math.min(.99, c[k] / (steps[n] || Infinity)) : 0; if (x > lv) { lv = x; top = say(c[k]); } } return top || 'Just started. Welcome!'; }
const tierOf = p => p.month > 0 && TIER[p.rank] || '';
const plate1 = p => { const t = tierOf(p); return `<span class="plate1 ${t}">${t ? `<i aria-hidden="true">${GEM[p.rank]}</i>` : ''}${esc(p.first)}</span>`; };
const face = n => { let h = 0; for (const c of n) h = (h * 31 + c.codePointAt(0)) % 360; return `<span class="face" style="--h:${h}" aria-hidden="true">${esc([...n][0] || '?').toUpperCase()}</span>`; };
const petFor = (p, happy) => plain() ? face(p.first) : p.pet && PETS[p.pet] ? petArt({ kind: p.pet, on: p.on.filter(i => ITEM[i]), days: p.full, happy }) : eggArt(0);
let FAM = null, famAt = 0, famErr = ''; try { FAM = me && JSON.parse(localStorage.getItem('sabay.fam')); } catch (e) { FAM = null; }
async function loadFam(force) {
  if (!me && !self.DEMO || (!force && Date.now() - famAt < 30000)) return; famAt = Date.now(); await syncNow();
  try { FAM = (await api('fam')).list; famErr = ''; try { localStorage.setItem('sabay.fam', JSON.stringify(FAM)); } catch (e) { /* shown this time only */ } } catch (e) { famErr = e.message; }
  showFam();
}
function showFam() { // waits while a window is open or a name is being typed
  if (tab !== 'pet' || petPart !== 'fam') return; if (document.querySelector('dialog[open]') || document.activeElement?.id === 'fn') { setTimeout(showFam, 700); return; } const y = scrollY; render(); scrollTo(0, y);
}
function cheer(l) { // one kind, useful line for the person looking
  const i = l.findIndex(p => p.you), p = l[i]; if (i < 0) return ''; const up = l.slice(0, i).reverse().find(x => x.rank < p.rank), gap = up ? up.month - p.month : 0;
  if (!p.month) return 'Finish one quest today and you’re on the board. Everyone starts somewhere!'; if (p.rank === 1) return l.length > 1 ? 'You’re leading the way! Invite someone for a walk today.' : 'You’re off to a great start!';
  return gap < 1 ? `You and ${esc(up.first)} are side by side. Keep each other going!` : `${gap === 1 ? 'Just 1 more quest' : `${gap} more quests`} to catch up with ${esc(up.first)}. You can do it!`;
}
function viewFam() {
  if (!me && !self.DEMO) return '<section><h2>Fit Fam</h2><p>Log in to see how your family is doing and cheer each other on.</p><button class="btn" data-do="relog">Log in</button></section>';
  const hid = S.game.hide, l = FAM || [];
  return `<section class="famlist"><div><${plain() ? 'h1' : 'h2'}>${ic('heart-handshake')} Fit Fam</${plain() ? 'h1' : 'h2'}><p class="soft">Stronger together. Tap someone to compare and be proud.</p></div>
  ${!S.game.first && !hid ? `<form id="ff" class="famname"><label for="fn">What’s your first name?</label><div><input id="fn" maxlength="16" autocomplete="given-name" value="${esc(myFirst() === 'You' ? '' : myFirst())}"><button class="btn">Save</button></div></form>` : ''}
  ${l.length ? `${hid ? '' : `<p class="cheer">${cheer(l)}</p>`}<ol class="fam">${l.map((p, i) => `<li><button class="${tierOf(p)} ${p.you ? 'you' : ''}" data-fam="${i}" aria-label="Number ${p.rank}, ${esc(p.first)}${p.you ? ', you' : ''}. ${bestOf(p)}"><b class="rk">${p.rank}</b><span class="fp">${petFor(p)}</span><span class="fi"><span class="fn">${plate1(p)}${p.you ? '<em>You</em>' : ''}</span><strong>${bestOf(p)}</strong><span class="fb" aria-hidden="true">${badgesOf(p).map(b => `<i>${b[0]}</i>`).join('') || '<small>First badge coming soon</small>'}</span></span><span class="fq"><b>${p.month}</b><small>quests</small></span></button></li>`).join('')}</ol>` : `<p>${famErr ? esc(famErr) : 'Getting everyone together…'}</p>`}
  ${l.length === 1 ? '<p>It’s only you for now. When your family creates accounts, they’ll show up here.</p>' : ''}
  <p class="soft small">The order is by quests finished in the last 30 days. Everyone with an account in this app can see it. Weight, meals and calories are never shown.</p>
  <div class="acts">${S.game.first && !hid ? '<button class="link" data-do="famname">Change my name</button>' : ''}<button class="link" data-do="famhide">${hid ? 'Show me in Fit Fam' : 'Hide me'}</button></div></section>`;
}
function openFam(i) {
  const p = FAM && FAM[i]; if (!p) return; const m = FAM.find(x => x.you), list = c => `<ul class="blist">${badgesOf(c).map(b => `<li><i aria-hidden="true">${b[0]}</i><span><b>${b[1]}</b><small>${b[2]}</small></span></li>`).join('') || '<li><span>First badge coming soon</span></li>'}</ul>`;
  if (p.you || !m) {
    const next = AWARDS.filter(a => a[3](p) < 1).sort((a, b) => b[3](p) - a[3](p))[0];
    sheet(`<div class="stack famone"><div class="stage">${petFor(p, true)}</div><h1>${plate1(p)}</h1><p>${bestOf(p)}</p>${p.you ? '<p><strong>Be proud of this. You did it, one day at a time.</strong></p>' : ''}<section><h2>${p.you ? 'Your badges' : 'Badges'}</h2>${list(p)}</section>${p.you && next ? `<section><h2>Next badge</h2><div class="exmatch"><i class="bigi" aria-hidden="true">${next[0]}</i><span><b>${next[1]}</b><small>${next[2]}</small><i class="qbar"><i style="width:${Math.round(next[3](p) * 100)}%"></i></i></span></div></section>` : ''}</div>`, p.first); return;
  }
  const rows = [['Quests in 30 days', 'month', ''], ['Best exercise streak', 'best', ' days'], ['Days with all quests', 'full', ''], ['Minutes of exercise', 'mins', ''], ['Days with 8 glasses', 'water', ''], ['Days eating well', 'food', '']], lead = rows.filter(r => m[r[1]] > p[r[1]]), them = rows.filter(r => p[r[1]] > m[r[1]]).sort((a, b) => p[b[1]] / (m[b[1]] || 1) - p[a[1]] / (m[a[1]] || 1)), low = s => s.toLowerCase();
  sheet(`<div class="stack famtwo"><div class="vs"><div>${petFor(m, true)}${plate1(m)}<small>You</small></div>${ic('heart-handshake')}<div>${petFor(p, true)}${plate1(p)}<small>${plain() ? 'Fit Fam' : PETS[p.pet] ? PETS[p.pet][0] : 'Egg'}</small></div></div>
  <dl class="cmp">${rows.map(([t, k, u]) => { const a = m[k], b = p[k], x = Math.max(a, b, 1); return `<div><dt>${t}</dt><dd class="${a >= b && a ? 'top' : ''}"><i style="width:${a / x * 100}%"></i><b>${fmt(a)}${u}</b></dd><dd class="${b >= a && b ? 'top' : ''}"><i style="width:${b / x * 100}%"></i><b>${fmt(b)}${u}</b></dd></div>`; }).join('')}</dl>
  <div class="proud">${lead.length ? `<p><strong>Be proud:</strong> you’re ahead in ${low(lead[0][0])}${lead[1] ? ` and ${low(lead[1][0])}` : ''}.</p>` : `<p><strong>Be proud:</strong> ${m.quests ? low(bestOf(m)) + '. You earned that!' : 'you’re here and you’re trying. That counts.'}</p>`}${them.length ? `<p><strong>Get inspired:</strong> ${esc(p.first)} is doing great with ${low(them[0][0])}. Ask how, or do it together!</p>` : `<p><strong>Cheer them on:</strong> ${esc(p.first)} could use a walking buddy. Invite them today!</p>`}</div>
  <section><h2>${esc(p.first)}’s badges</h2>${list(p)}</section></div>`, `You and ${p.first}`);
}
function saveFirst(v) { v = FIT.clean(v, 16); if (!v) return false; S.game.first = v; if (!save()) return false; if (FAM) { const m = FAM.find(p => p.you); if (m) m.first = v; } famAt = 0; return true; }
document.addEventListener('submit', e => { if (e.target.id !== 'ff') return; e.preventDefault(); if (!saveFirst($('#fn').value)) { $('#fn').focus(); return; } if ($('#sheet').open) $('#sheet').close(); document.activeElement.blur(); render(); toast(`Hi ${S.game.first}! 👋`); loadFam(true); });
document.addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (b) openFam(+b.dataset.fam); });
const famName = () => sheet(`<form id="ff" class="stack"><h1 style="font-size:1.5rem">Your first name</h1><div class="field"><label for="fn">Shown in Fit Fam</label><input id="fn" maxlength="16" autocomplete="given-name" value="${esc(S.game.first || '')}"></div><button class="btn">Save</button></form>`, 'Your first name');
function famHide() { S.game.hide = S.game.hide ? undefined : true; if (!save()) return; if (S.game.hide && FAM) FAM = FAM.filter(p => !p.you); render(); toast(S.game.hide ? 'You’re hidden. Others can’t see you now' : 'You’re back in Fit Fam'); loadFam(true); }
