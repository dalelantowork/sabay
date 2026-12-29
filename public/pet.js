'use strict';
/* FitCoins, the pet and its small shop. The balance is never stored: it's added up from the days' finished quests minus what was bought,
   so tapping twice, undoing or restarting can't create coins. */
const DAILY = ['burn', 'water', 'food'], PAY = 20, BONUS = 40;
const SHOP = [['bow', 'Pink Bow', 200, 'head'], ['hat', 'Wizard Hat', 350, 'head'], ['bed', 'Cozy Bed', 500, 'place'], ['wings', 'Rainbow Wings', 800, 'back']];
const GIFT = ['scarf', 'Red Scarf', 0, 'neck'], ITEM = Object.fromEntries([...SHOP, GIFT].map(x => [x[0], x]));
const GROWTH = [[1, 'gets a first sticker'], [3, 'learns a happy dance'], [7, 'gets a red scarf'], [14, 'grows up'], [30, 'turns golden']];
const plain = () => !!S.game.plain; // normal mode: no pets and no coins on screen. Everything earned is still kept
const petName = () => S.game.name || (S.game.pet ? PETS[S.game.pet][1] : 'Your egg');
const STICKERS = ['🥭', '⭐', '🌈', '🍀', '🌻', '🏝️', '🦋', '🎈', '🍉', '🌙', '🐚', '☀️', '🪁', '🌺'];
const stickerFor = k => STICKERS[((daysBetween('2026-01-01', k) * 5) % STICKERS.length + STICKERS.length) % STICKERS.length];
const paid = k => S.coins[k] || [];
const earnedCoins = () => Object.values(S.coins).reduce((a, l) => a + DAILY.filter(q => l.includes(q)).length * PAY + (l.includes('all') ? BONUS : 0), 0);
const coins = () => Math.max(0, earnedCoins() - S.game.own.reduce((a, i) => a + ITEM[i][2], 0));
const fullDays = () => Object.values(S.coins).filter(l => l.includes('all')).length;
const questsEver = () => Object.values(S.coins).reduce((a, l) => a + DAILY.filter(q => l.includes(q)).length, 0);
const owned = () => [...S.game.own, ...(fullDays() >= 7 ? ['scarf'] : [])];
const coin = n => `<span class="coin"><i aria-hidden="true">F</i>${fmt(n)}<span class="sr"> FitCoins</span></span>`;
// Write down finished quests for a day. Each can only be written once, and nothing is ever taken back.
function award(k, list) {
  if (k < S.game.start) return null; const had = paid(k), neu = DAILY.filter(id => !had.includes(id) && list.some(q => q.id === id && q.d)); if (!neu.length) return null;
  const all = DAILY.every(id => had.includes(id) || neu.includes(id)) && !had.includes('all'); S.coins[k] = [...had, ...neu, ...(all ? ['all'] : [])];
  const n = fullDays(), hit = all ? GROWTH.find(g => g[0] === n) : null; if (hit && n === 7 && !S.game.on.includes('scarf')) S.game.on = [...S.game.on, 'scarf'];
  return { neu, all, got: neu.length * PAY + (all ? BONUS : 0), hit };
}

/* ---------- the quest card on Today ---------- */
const PACE = [[9, 1], [11, 3], [13, 4], [15, 5], [17, 6], [19, 7], [20, 8]]; // glasses you'd have by each hour
const waterDue = () => (PACE.filter(p => new Date().getHours() >= p[0]).pop() || [0, 0])[1];
function petSays(q, n) {
  const w = S.water[today()] || 0, h = new Date().getHours(), left = q.filter(x => !x.ok);
  if (!S.game.pet && !plain()) return ['Your egg is wobbling! Tap it to hatch. 🥚', 'hatch'];
  if (n === 3) return ['All quests done! You’re amazing. 💙', '']; if (!left.length) return ['', ''];
  if (!q[1].ok && w < waterDue()) return [`Water time! 💧 You’ve had ${w} of 8 glasses.`, 'thirst']; if (left.length === 1 && left[0].tip) return [left[0].tip, '']; if (left.length === 1) return [`Just one more: ${left[0].name.toLowerCase()}!`, ''];
  return [h < 11 ? 'Good morning! Ready for today’s quests?' : h < 18 ? 'We’ve got this. One quest at a time.' : 'Still time to finish today’s quests!', ''];
}
function questCard() {
  const q = quests(today()), n = q.filter(x => x.ok).length, done = n === 3, [say, mood] = petSays(q, n);
  return `<section class="qcard ${done ? 'alldone' : ''} ${mood}" aria-label="Today’s quests"><header><button data-tab="goal"><h2>Today’s quests</h2><span class="qn">${n}/3 completed</span></button>${plain() ? '' : `<button data-do="pet" class="purse" aria-label="${fmt(coins())} FitCoins. Open pet shop">${coin(coins())}</button>`}</header>
  <div class="qprog" role="img" aria-label="${n} of 3 quests completed">${q.map(x => `<i class="${x.ok ? 'on' : ''}"><b style="width:${x.ok ? 100 : Math.min(96, Math.round(x.p * 100))}%"></b></i>`).join('')}</div>
  ${S.game.pet || plain() ? `<div class="qsay"><p>${say}</p>${done ? `<span class="sticker" role="img" aria-label="Today’s sticker">${stickerFor(today())}</span>` : ''}</div>` : `<button class="qegg" data-do="egg">${eggArt(0)}<span>${say}</span></button>`}
  <div class="qbtns">${q.map(x => `<button data-quest="${x.a || 'food'}" class="${x.ok ? 'on' : ''}" aria-label="${x.name}: ${x.ok ? 'done' : x.short + (x.id === 'water' ? '. Tap to add a glass' : '')}"><span>${ic(x.ok ? 'check' : x.i)}</span><b>${x.name}</b><small>${x.ok ? plain() ? 'Done' : `+${PAY} earned` : x.short}</small></button>`).join('')}</div></section>`;
}

function questPeek() { // slim bar at the very top of Today
  const q = quests(today()), n = q.filter(x => x.ok).length;
  return `<button class="qpeek ${n === 3 ? 'on' : ''}" data-do="toquests"><b>${n === 3 ? `Quests done! ${stickerFor(today())}` : `Quests ${n}/3`}</b><span class="qprog">${q.map(x => `<i class="${x.ok ? 'on' : ''}"><b style="width:${x.ok ? 100 : Math.min(96, Math.round(x.p * 100))}%"></b></i>`).join('')}</span>${plain() ? '' : coin(coins())}</button>`;
}

/* ---------- celebration: short, on top, never blocks the app ---------- */
let partyT;
function party(k, extra, hit) {
  const old = $('#party'); if (old) old.remove(); clearTimeout(partyT); const d = document.createElement('div'); d.id = 'party'; d.setAttribute('role', 'status');
  d.innerHTML = `<button aria-label="Close">${plain() ? ic('trophy', 'chip xl') : petArt({ happy: true })}<span><strong>All quests done!</strong>${plain() ? '' : `<b class="plus100">+${DAILY.length * PAY + BONUS} FitCoins</b>`}<small>${hit && S.game.pet && !plain() ? esc(petName()) + ' ' + hit[1] + '!' : 'Today’s sticker: ' + stickerFor(k)}${extra ? ' ' + extra : ''}</small></span><i class="sticker" aria-hidden="true">${stickerFor(k)}</i></button>`;
  document.body.append(d); d.firstChild.onclick = () => d.remove(); confetti(); partyT = setTimeout(() => d.remove(), 5000);
}

/* ---------- the egg: hatches once into a random pet, saved right away so closing the app can't change it ---------- */
function luckyPet(not) { const ks = Object.keys(PETS).filter(k => k !== not), a = new Uint32Array(1), top = 4294967296 - 4294967296 % ks.length; do crypto.getRandomValues(a); while (a[0] >= top); return ks[a[0] % ks.length]; }
let eggSeen = false;
function openEgg() {
  eggSeen = true; let taps = 0; const say = ['Something is moving inside. Tap the egg!', 'It’s cracking! Tap again!', 'Almost there. One more!'];
  const d = sheet(`<div class="stack petpage win"><h1>Your egg is ready to hatch!</h1><button class="stage eggbtn" id="egg" aria-label="Tap the egg to hatch it">${eggArt(0)}</button><p id="eg" role="status">${say[0]}</p><p class="soft small">One of ${Object.keys(PETS).length} pets is inside. Which one is a surprise.</p><button class="link" id="later">Later</button></div>`, 'Hatch your egg');
  $('#later', d).onclick = () => d.close();
  $('#egg', d).onclick = async e => {
    const b = e.currentTarget; if (taps >= 3) return; taps++; if (navigator.vibrate) try { navigator.vibrate(40 * taps); } catch (x) { /* optional */ }
    if (taps < 3) { b.innerHTML = eggArt(taps); b.firstChild.classList.add('shake'); $('#eg', d).textContent = say[taps]; return; }
    b.classList.add('burst'); if (me && navigator.onLine !== false) await Promise.race([syncNow(), new Promise(r => setTimeout(r, 1500))]); // it may have hatched on another phone
    if (!S.game.pet) { S.game.pet = luckyPet(); save(); } if (d.open) reveal(d);
  };
}
function reveal(d) {
  const [kind, name] = PETS[S.game.pet]; d.innerHTML = `<div class="stack petpage win"><h1>It’s ${/^[AEIOU]/.test(kind) ? 'an' : 'a'} ${kind.toLowerCase().replace('sarimanok', 'Sarimanok')}!</h1><div class="stage hatched">${petArt({ happy: true, days: Math.max(3, fullDays()) })}</div>${nameForm(name)}</div>`; d.scrollTop = 0; bindName(d, true); confetti(d); render();
}
const nameForm = name => `<form id="nf" class="stack" novalidate><div class="field"><label for="pn">Give your pet a name</label><input id="pn" maxlength="16" autocomplete="off" value="${esc(S.game.name || name)}"></div><button class="btn">Save name</button></form>`;
function bindName(d, first) { $('#nf', d).onsubmit = e => { e.preventDefault(); const v = $('#pn', d).value.trim().slice(0, 16); S.game.name = v && v !== PETS[S.game.pet][1] ? v : ''; if (!save()) return; render(); d.close(); toast(first ? `Welcome, ${petName()}! 💙` : `Hello, ${petName()}!`); }; }
function openName() { bindName(sheet(`<div class="stack petpage win"><div class="stage">${petArt()}</div>${nameForm(PETS[S.game.pet][1])}</div>`, 'Pet name'), false); }
// Show the egg once each time the app opens until it's hatched. Wait for the account first, in case it hatched on another phone.
/* ---------- one second chance: hatch another egg, then keep one ---------- */
const secondEgg = () => !plain() && !!S.game.pet && !S.game.second;
let secondSeen = false;
function openSecond() {
  secondSeen = true; if (S.game.alt) { choosePet(); return; } let taps = 0;
  const d = sheet(`<div class="stack petpage win"><h1>A second egg appeared!</h1><p>Hatch it to meet another pet, then keep the one you like most.</p><button class="stage eggbtn" id="egg" aria-label="Tap the second egg">${eggArt(0)}</button><p id="eg" role="status">Tap the egg three times.</p><button class="link" id="keep">Keep ${esc(petName())}, no second egg</button><button class="link" id="later">Decide later</button></div>`, 'Second egg');
  $('#later', d).onclick = () => d.close(); $('#keep', d).onclick = () => { S.game.second = true; if (!save()) return; d.close(); render(); toast(`${petName()} is so happy to stay! 💙`); };
  $('#egg', d).onclick = e => { const b = e.currentTarget; if (taps >= 3) return; taps++; if (taps < 3) { b.innerHTML = eggArt(taps); b.firstChild.classList.add('shake'); $('#eg', d).textContent = taps === 1 ? 'It’s cracking! Tap again!' : 'One more!'; return; } b.classList.add('burst'); S.game.alt = luckyPet(S.game.pet); save(); setTimeout(() => { if (d.open) { confetti(d); choosePet(); } }, 450); };
}
function choosePet() {
  const a = S.game.pet, b = S.game.alt, card = (k, name, was) => `<button class="pickpet" data-k="${k}"><span class="stage">${petArt({ kind: k, happy: true, days: Math.max(3, fullDays()), on: [] })}</span><b>${esc(name)}</b><small>${PETS[k][0]}${was ? ', your pet now' : ', new'}</small></button>`;
  const d = sheet(`<div class="stack petpage win"><h1>Who do you want to keep?</h1><p>Pick one. The other goes to live in the wild, and you can’t change it later.</p><div class="twopets">${card(a, petName(), 1)}${card(b, PETS[b][1])}</div><button class="btn" id="go" disabled>Choose a pet</button><button class="link" id="later">Decide later</button></div>`, 'Choose your pet'); let pick = null;
  $('#later', d).onclick = () => d.close(); d.querySelectorAll('[data-k]').forEach(x => { x.onclick = () => { pick = x.dataset.k; d.querySelectorAll('[data-k]').forEach(y => y.setAttribute('aria-pressed', y === x)); const g = $('#go', d); g.disabled = false; g.textContent = `Keep ${pick === a ? petName() : PETS[pick][1]}`; }; });
  $('#go', d).onclick = () => { if (!pick) return; const fresh = pick !== a; S.game.pet = pick; if (fresh) S.game.name = ''; delete S.game.alt; S.game.second = true; if (!save()) return; render(); if (fresh) reveal(d); else { d.close(); confetti(); toast(`${petName()} is so happy to stay! 💙`); } };
}
const eggTime = () => !plain() && S.profile && !S.game.pet && !eggSeen && !self.DEMO && !(me && cloudState === 'off' && navigator.onLine !== false);

/* ---------- reminders, sent by the server so they arrive when the app is closed ---------- */
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in self && 'Notification' in self;
let pushOn = false; try { pushOn = localStorage.getItem('sabay.push') === '1'; } catch (e) { /* off */ }
const setPush = v => { pushOn = v; try { v ? localStorage.setItem('sabay.push', '1') : localStorage.removeItem('sabay.push'); } catch (e) { /* asks again */ } };
const remindCard = () => self.DEMO ? '' : `<section><h2>Reminders</h2>${!me ? '<p class="soft">Log in to get reminders when the app is closed.</p>' : !canPush() ? `<p class="soft">${isIOS ? 'On iPhone, add Sabay to your home screen and open it from there to get reminders.' : 'This browser can’t show reminders.'}</p>` : `<p class="soft">A gentle nudge at 10 AM, 1 PM, 4 PM and 7 PM, only if you’re behind on water or still have quests left. They stop once you’re done for the day.</p><button class="btn ${pushOn ? 'quiet' : ''}" data-do="${pushOn ? 'pushoff' : 'pushon'}">${pushOn ? 'Turn off reminders' : 'Turn on reminders'}</button>`}</section>`;
async function pushStart(quiet) {
  try {
    if (!quiet && await Notification.requestPermission() !== 'granted') { toast('Notifications are blocked. Allow them for Sabay in your phone’s settings.'); return; }
    if (Notification.permission !== 'granted') { setPush(false); return; }
    const reg = await navigator.serviceWorker.ready, { key } = await api('push-key'), raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    let sub = await reg.pushManager.getSubscription(); if (sub && sub.options.applicationServerKey && new Uint8Array(sub.options.applicationServerKey).join() !== raw.join()) { await sub.unsubscribe(); sub = null; }
    sub = sub || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw }); await api('push-on', { endpoint: sub.endpoint, tz: -new Date().getTimezoneOffset() }); setPush(true); if (!quiet) { render(); toast('Reminders are on'); }
  } catch (e) { if (!quiet) toast(e instanceof ApiError ? e.message : 'Couldn’t turn on reminders on this phone.'); }
}
async function pushStop(quiet) { try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('push-off', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); } } catch (e) { /* already off */ } setPush(false); if (!quiet) { render(); toast('Reminders are off'); } }
