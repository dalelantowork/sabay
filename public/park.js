'use strict';
/* The pet's own life: what it does, what it says, the park, and the strip at the top of every screen where it lives. */
const ACTS = { // name shown on the button, icon, how long it lasts, what it says
  eat: ['Snack', 'meat', 6000, ['Nom nom nom!', 'Yum! Good food, good mood.', 'Mmm, mango!']], bath: ['Bath', 'bath', 7000, ['Splish splash! 🛁', 'So many bubbles!', 'Squeaky clean!']], lift: ['Exercise', 'barbell', 6000, ['One, two! One, two!', 'Look how strong I am!', 'We can do hard things!']],
  ball: ['Play', 'ball-football', 6000, ['Catch!', 'Again, again!', 'This is so fun!']], sleep: ['Nap', 'zzz', 7000, ['Zzz…', 'Resting is healthy too…', 'Five more minutes…']], dance: ['Dance', 'music', 5000, ['Woohoo!', 'Dance with me!', 'This is my song!']]
};
const MOVES = { // ways of getting about: name, icon, what it says afterwards
  hop: ['Hop', 'arrow-bounce', ['Boing, boing, boing!', 'Hopping is exercise too!']], zoom: ['Zoomies', 'wind', ['Zoooom! 💨', 'I’ve got so much energy!']], roll: ['Roll', 'rotate-clockwise', ['Whee! Everything’s spinning!', 'Ta-da!']],
  peek: ['Peekaboo', 'eye', ['Peekaboo! 👀', 'Did you miss me?']], float: ['Balloon', 'balloon', ['I can see everything from up here!', 'Up, up and away! 🎈']], chase: ['Butterfly', 'butterfly', ['So pretty! 🦋', 'Come back, little friend!']]
};
const RESTING = { sit: 2600, hop: 1200 };

/* ---------- words ---------- */
const WORDS = {
  any: ['I’m so glad you’re here! 💙', 'Small steps still count.', 'You’re doing better than you think.', 'Be kind to yourself today.', 'I believe in you!', 'One good choice at a time.', 'Progress, not perfection.', 'You showed up. That’s the hard part!', 'Deep breath. You’ve got this.', 'Proud of you, always.'],
  lose: ['Steady and slow gets us there.', 'Eating enough keeps your energy up!', 'A walk together? I’ll race you!', 'You don’t need to be perfect, just steady.', 'Craving something? Burn a little, then enjoy it!'],
  gain: ['Every good meal makes you stronger!', 'How about a snack? I’ll have one too!', 'Food is fuel. Let’s fill up!', 'A little exercise helps you build muscle 💪', 'Eating often makes it easier!'],
  keep: ['Balance looks good on you!', 'You’re keeping it steady. Nice!', 'Healthy habits, happy us!'],
  tap: ['Hehe, that tickles!', 'Hi hi hi! 👋', 'Boop!', 'You found me!', 'I like you a lot!', 'Again!', 'Wheee!', 'High five! ✋']
};
let lastWord = '';
const oneOf = l => { const r = l.filter(x => x !== lastWord), v = r[Math.floor(Math.random() * r.length)] || l[0]; lastWord = v; return v; };
function petLine() { // something useful when there is something useful to say, otherwise something kind
  const q = quests(today()), left = q.filter(x => !x.ok), w = S.water[today()] || 0, h = new Date().getHours(), use = [];
  if (!left.length) use.push('All quests done! You’re amazing today!', 'Best day ever! Let’s rest now. 🌙'); else {
    if (!q[1].ok && w < waterDue()) use.push(`Water break? You’ve had ${w} of 8. 💧`, 'Let’s drink a glass together! 💧'); if (!q[0].ok && h >= 8 && h < 21) use.push('Want to move a little with me?', 'Ten minutes is a great start!');
    if (!q[2].ok && aim() === 'gain') use.push(`${fmt(Math.max(0, allow(today()) - total(entries(today()))))} calories to go. Snack time!`); if (left.length === 1) use.push('Just one more quest! So close!');
  }
  return oneOf(use.length && Math.random() < .55 ? use : [...WORDS.any, ...WORDS[aim()]]);
}

/* ---------- moving about ---------- */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
class Walker { // moves a pet around inside a box and gives it things to do
  constructor(host, o) { this.host = host; this.o = o; this.x = null; this.face = 1; this.t = 0; }
  get box() { return this.host.clientWidth; }
  draw(act, happy) { const e = this.el; if (!e) return; e.innerHTML = petArt({ act, happy, days: fullDays() }); e.style.setProperty('--face', act === 'walk' ? this.face : 1); this.act = act; }
  start(el) { this.el = el; const w = this.box, s = el.offsetWidth; if (this.x === null) this.x = this.o.home(w, s); this.place(); this.draw(''); this.next(1200); }
  place() { this.el.style.transform = `translateX(${this.x}px)`; }
  stop() { clearTimeout(this.t); }
  halt() { this.el.classList.remove('air'); // stop where it is right now, even halfway through a move
    clearTimeout(this.t); if (!this.run || this.run.playState !== 'running') return; const m = new DOMMatrix(getComputedStyle(this.el).transform); this.run.cancel(); if (this.spin) this.spin.cancel(); this.x = Math.max(0, Math.min(this.box - this.el.offsetWidth, m.m41)); this.place();
  }
  go(frames, ms, ease = 'linear') { // frames: [when, x, y, tilt]
    this.run = this.el.animate(frames.map(([offset, x, y = 0, r = 0]) => ({ offset, transform: `translate(${x}px,${y}px) rotate(${r}deg)`, easing: ease })), { duration: ms }); this.x = frames[frames.length - 1][1]; this.place();
  }
  move(kind, say) {
    this.halt(); if (still()) { this.draw('', true); if (say) this.o.say(oneOf(MOVES[kind][2])); this.t = setTimeout(() => { this.draw(''); this.next(2000); }, 2500); return; }
    const w = this.box, s = this.el.offsetWidth, a = this.x, end = w - s, x = a + s / 2 < w / 2 ? end - 6 - Math.random() * end * .2 : 6 + Math.random() * end * .2, dir = x > a ? 1 : -1; this.face = dir; let ms = 3000; this.el.classList.toggle('air', ['hop', 'roll', 'float'].includes(kind));
    if (kind === 'hop') { const n = Math.max(3, Math.round(Math.abs(x - a) / 48)), f = [[0, a]]; for (let i = 0; i < n; i++) f.push([(i + .5) / n, a + (x - a) * (i + .5) / n, -s * .2, 4 * dir], [(i + 1) / n, a + (x - a) * (i + 1) / n]); this.draw('', false); this.go(f, ms = n * 420, 'ease-in-out'); }
    if (kind === 'zoom') { this.draw('run'); const far = dir > 0 ? [end, 0, end] : [0, end, 0]; ms = 3400; this.go([[0, a], [.25, far[0], 0, 0], [.6, far[1], 0, 0], [1, x]], ms, 'ease-in-out'); [[.25, -dir], [.6, dir]].forEach(([t, d]) => setTimeout(() => { if (this.act === 'run') this.el.style.setProperty('--face', d); }, ms * t)); }
    if (kind === 'roll') { this.draw('', true); this.go([[0, a], [1, x]], ms = 2200, 'ease-in-out'); this.spin = this.el.firstElementChild.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${dir * 720}deg)` }], { duration: ms, easing: 'ease-in-out' }); }
    if (kind === 'peek') { const left = a + s / 2 < w / 2, out = left ? -s - 4 : w + 4, half = left ? -s * .42 : w - s * .58, t = left ? 14 : -14; this.face = left ? -1 : 1; this.draw('walk'); ms = 6000; const home = left ? 8 : end - 8; this.go([[0, a], [.16, out], [.3, out], [.38, half, 0, t], [.52, half, 0, t], [.58, out], [.7, out], [.76, half, 0, t], [.86, half, 0, t], [1, home]], ms, 'ease-in-out'); setTimeout(() => { if (this.act === 'walk') this.draw('', true); }, ms * .2); }
    if (kind === 'float') { this.draw('float', true); ms = 6500; const u = this.o.high || -18; this.go([[0, a], [.2, a + (x - a) * .1, u, -4], [.4, a + (x - a) * .35, u * .7, 4], [.6, a + (x - a) * .6, u, -4], [.8, a + (x - a) * .85, u * .7, 4], [1, x]], ms, 'ease-in-out'); }
    if (kind === 'chase') { this.draw('chase'); this.el.style.setProperty('--face', dir); ms = 5200; const f = [[0, a]]; for (let i = 1; i <= 4; i++) f.push([i / 4 - .14, a + (x - a) * (i - .5) / 4, -s * .13], [i / 4 - .06, a + (x - a) * i / 4], [i / 4, a + (x - a) * i / 4]); this.go(f, ms, 'ease-in-out'); }
    this.t = setTimeout(() => { this.el.classList.remove('air'); this.draw('', true); if (say) this.o.say(oneOf(MOVES[kind][2])); this.next(1800); }, ms);
  }
  next(ms) { clearTimeout(this.t); this.t = setTimeout(() => this.live(), ms); }
  live() {
    if (!this.el || !this.el.isConnected) return; if (document.hidden || !S.game.pet || (this.o.quiet && this.o.quiet())) { this.next(3000); return; }
    const r = Math.random(); if (document.querySelector('.saying:not([hidden])')) { this.draw(''); this.next(1500); } /* stays put while talking */ else if (!still() && r < this.o.roam) this.walk(); else if (r < this.o.roam + this.o.busy) { const l = Object.keys(Math.random() < .5 && !still() ? MOVES : ACTS).filter(k => k !== this.did); this.play(this.did = l[Math.floor(Math.random() * l.length)]); } else { this.draw('', r > .9); this.next(RESTING.sit + Math.random() * 3000); }
  }
  walk(to) {
    this.halt(); const w = this.box, s = this.el.offsetWidth, x = Math.max(0, Math.min(w - s, to ?? this.o.spot(w, s))), far = Math.abs(x - this.x); if (far < 12) { this.next(900); return; }
    this.face = x > this.x ? 1 : -1; this.draw('walk'); const ms = Math.max(500, far * 15), from = this.x; this.x = x;
    this.go([[0, from], [1, x]], ms, 'ease-in-out'); this.t = setTimeout(() => { this.draw(''); this.next(900 + Math.random() * 1800); }, ms);
  }
  play(act, say) { if (MOVES[act]) { this.move(act, say); return; } this.halt(); this.draw(act, act === 'dance'); if (say) this.o.say(oneOf(ACTS[act][3])); this.t = setTimeout(() => { this.draw('', true); this.next(1500); }, ACTS[act][2]); }
  poke() { // a tap: jump, spin, wiggle or roll, with hearts
    const now = Date.now(); this.halt(); this.pokes = [...(this.pokes || []).filter(t => now - t < 4000), now]; clearTimeout(this.t); this.draw('', true); const tricks = ['t-jump', 't-spin', 't-wiggle', 't-flip'], e = this.el; e.classList.remove(...tricks); void e.offsetWidth; e.classList.add(tricks[Math.floor(Math.random() * 4)]);
    if (navigator.vibrate) try { navigator.vibrate(20); } catch (x) { /* optional */ } hearts(e, this.pokes.length > 4 ? 8 : 4); this.o.say(this.pokes.length > 4 ? 'Hahaha, stop, that tickles! 🤣' : Math.random() < .5 ? oneOf(WORDS.tap) : petLine()); this.t = setTimeout(() => { e.classList.remove(...tricks); this.draw(''); this.next(1500); }, 1500);
  }
}
function hearts(el, n) { if (still()) return; const r = el.getBoundingClientRect(), h = document.createElement('div'); h.className = 'hearts'; h.setAttribute('aria-hidden', 'true'); h.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .45}px`; h.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--x:${Math.round(Math.random() * 90 - 45)}px;--d:${i * 90}ms">${['💙', '💛', '✨', '💚'][i % 4]}</i>`).join(''); document.body.append(h); setTimeout(() => h.remove(), 1900); }

/* ---------- the companion on every screen ---------- */
let buddyLook = '', sayT, chatT;
const buddy = new Walker({ get clientWidth() { const n = $('#buddy'); return n ? n.clientWidth : 0; } }, { roam: .38, busy: .42, home: (w, s) => 12, spot: (w, s) => Math.random() < .5 ? 6 + Math.random() * w * .16 : w - s - 6 - Math.random() * w * .16, say: t => speak(t), quiet: () => !!document.querySelector('dialog[open]') });
function drawBuddy() { // called after every screen change
  let b = $('#buddy'); const on = S.profile && !plain() && tab !== 'pet'; if (plain()) document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => { m.content = ['#FFD566', '#1B2744'][i]; }); document.documentElement.classList.toggle('haspet', !!on); if (!on) { if (b) b.hidden = true; buddy.stop(); buddyLook = ''; return; }
  if (!b) { b = document.createElement('div'); b.id = 'buddy'; b.innerHTML = '<div class="scene"></div><button><span></span></button><p class="saying" role="status" hidden></p>'; document.body.append(b); $('button', b).onclick = () => { if (S.game.pet) buddy.poke(); else openEgg(); }; $('.saying', b).onclick = () => { $('.saying', b).hidden = true; }; }
  b.hidden = false; $('button', b).setAttribute('aria-label', S.game.pet ? `${petName()}, your pet. Tap to play` : 'Your egg. Tap to hatch'); const look = JSON.stringify([S.game.pet, S.game.on, fullDays(), partOfDay()]); if (look === buddyLook) return; $('.scene', b).innerHTML = stripScene(); buddyLook = look; buddy.stop(); buddy.start($('button', b));
  if (!chatT) chatT = setInterval(() => { if (!document.hidden && S.game.pet && !document.querySelector('dialog[open]')) speak(petLine()); }, 80000), greet(2600);
}
const greet = ms => setTimeout(() => { if (!S.game.pet || !speak(hello())) greet(3000); }, ms); // waits until nothing is in the way
const hello = () => { const h = new Date().getHours(), n = fullDays(); return oneOf([h < 11 ? 'Good morning! Ready for today?' : h < 17 ? 'Hi! I missed you!' : 'Good evening! How was your day?', n ? `Day ${n + 1} together. Let’s go!` : 'Let’s have a great first day!', petLine()]); };
function speak(text) { // short, never over a dialog or another message
  if (plain()) return false;
  const s = tab === 'pet' ? $('.park .saying') : $('#buddy .saying'); if (!s || ($('#toast') && $('#toast').textContent) || $('#party') || document.querySelector('dialog[open]')) return false; clearTimeout(sayT); s.textContent = text; s.hidden = false; if (tab !== 'pet') { besidePet(s); return true; } const b = park, w = b.box, x = b.x + (b.el ? b.el.offsetWidth / 2 : 30), half = Math.min(120, w / 2 - 12); s.style.left = Math.max(half + 8, Math.min(w - half - 8, x)) + 'px'; s.style.setProperty('--tip', `${x - Math.max(half + 8, Math.min(w - half - 8, x))}px`); s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); sayT = setTimeout(() => { s.hidden = true; }, 5200); return true;
}
function besidePet(s) { // in the strip the words go beside the pet, on whichever side has more room
  const w = buddy.box, z = buddy.el.offsetWidth, x = buddy.x, left = x + z / 2 > w / 2; s.classList.toggle('left', left); s.style.left = (left ? x + 4 : x + z - 4) + 'px'; s.style.maxWidth = Math.min(230, (left ? x : w - x - z) - 6) + 'px';
  s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); sayT = setTimeout(() => { s.hidden = true; }, 5200);
}
const react = act => { if (plain()) return; const b = tab === 'pet' ? park : buddy; if (S.game.pet && b.el && b.el.isConnected) b.play(act); }; // joins in with what you just did

/* ---------- the park ---------- */
const park = new Walker({ get clientWidth() { const p = $('.park'); return p ? p.clientWidth : 0; } }, { roam: .3, busy: .55, high: -70, home: (w, s) => w / 2 - s / 2, spot: (w, s) => 8 + Math.random() * (w - s - 16), say: t => speak(t), quiet: () => !!document.querySelector('dialog[open]') });
let petPart = 'park';
const partOfDay = () => { const h = new Date().getHours(); return h < 6 || h >= 19 ? 'night' : h >= 17 ? 'dusk' : 'day'; };
function colors() { const p = partOfDay(), n = p === 'night', d = p === 'dusk'; return { n, d, sky: n ? ['#1B2B5E', '#4A5FA5'] : d ? ['#FF9F7A', '#FFD9A0'] : ['#8FD0FF', '#DDF3FF'], g: n ? ['#2F6B57', '#3F8168', '#27594A'] : ['#7CCB74', '#96DB83', '#5FB35F'] }; }
function stripScene() { // a long, low view of the same park
  const { n, d, sky, g } = colors(); document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = sky[0]; });
  return `<svg viewBox="0 0 560 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="560" height="150" fill="url(#sky2)"/>
  ${n ? '<circle cx="280" cy="30" r="14" fill="#FFF3C4"/><circle cx="286" cy="26" r="12" fill="#22336b"/>' + [[110, 20], [150, 48], [200, 24], [330, 44], [380, 18], [440, 40]].map(([x, y]) => `<circle class="star" cx="${x}" cy="${y}" r="1.600" fill="#fff"/>`).join('') : `<circle cx="280" cy="${d ? 58 : 32}" r="15" fill="#FFE066"/>`}
  <g class="cloud" fill="#fff" opacity="${n ? .22 : .9}"><ellipse cx="180" cy="40" rx="24" ry="9"/><ellipse cx="172" cy="33" rx="12" ry="9"/><ellipse cx="188" cy="31" rx="14" ry="11"/></g><g class="cloud two" fill="#fff" opacity="${n ? .16 : .75}"><ellipse cx="372" cy="48" rx="21" ry="8"/><ellipse cx="366" cy="42" rx="10" ry="8"/><ellipse cx="379" cy="41" rx="11" ry="9"/></g>
  <path d="M0 98q90-34 190-8t180-10 190 8v62H0z" fill="${g[2]}"/><path d="M0 118q140-16 280-4t280-4v40H0z" fill="${g[0]}"/><path d="M0 134q140-10 280-2t280-2v20H0z" fill="${g[1]}"/>
  ${[[112, 128, '#FF7EB6'], [214, 138, '#FFD94A'], [262, 124, '#fff'], [338, 139, '#FF7EB6'], [398, 126, '#FFD94A'], [454, 138, '#fff']].map(([x, y, f]) => `<path d="M${x} ${y}v7" stroke="${g[2]}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3.200" fill="${f}"/>`).join('')}</svg>`;
}
function parkScene() {
  const { n, d, sky, g } = colors(); document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = sky[0]; });
  return `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="400" height="320" fill="url(#sky)"/>
  ${n ? '<circle cx="330" cy="98" r="24" fill="#FFF3C4"/><circle cx="340" cy="91" r="21" fill="#2d4180"/>' + [[40, 40], [90, 74], [150, 30], [210, 64], [270, 28], [60, 108], [370, 104]].map(([x, y]) => `<circle class="star" cx="${x}" cy="${y}" r="2.500" fill="#fff"/>`).join('') : `<circle cx="336" cy="${d ? 126 : 100}" r="27" fill="#FFE066"/>`}
  <g transform="translate(40 34)"><g class="cloud" fill="#fff" opacity="${n ? .25 : .9}"><ellipse cx="86" cy="64" rx="34" ry="13"/><ellipse cx="74" cy="55" rx="17" ry="13"/><ellipse cx="98" cy="52" rx="20" ry="16"/></g><g class="cloud two" fill="#fff" opacity="${n ? .18 : .75}"><ellipse cx="236" cy="92" rx="28" ry="10"/><ellipse cx="228" cy="84" rx="14" ry="11"/><ellipse cx="246" cy="83" rx="15" ry="12"/></g></g>
  <path d="M0 190q70-52 150-18t140-14 110 22v140H0z" fill="${g[2]}"/><path d="M0 214q110-30 210-8t190-8v122H0z" fill="${g[0]}"/>
  <g><rect x="44" y="148" width="13" height="62" rx="5" fill="#8A5A34"/><circle cx="50" cy="126" r="34" fill="${g[2]}"/><circle cx="30" cy="142" r="22" fill="${g[2]}"/><circle cx="72" cy="142" r="23" fill="${g[2]}"/><circle cx="40" cy="122" r="6" fill="#FFB03A"/><circle cx="64" cy="134" r="6" fill="#FFB03A"/><circle cx="54" cy="108" r="6" fill="#FFB03A"/></g>
  <g><path d="M322 214v-38M372 214v-38" stroke="#B9782F" stroke-width="6"/><path d="M312 176h70" stroke="#B9782F" stroke-width="6" stroke-linecap="round"/><path d="M332 178v26M362 178v26" stroke="#6B4A2A" stroke-width="2.500"/><rect x="326" y="202" width="42" height="7" rx="3" fill="#E5484D"/></g>
  <path d="M0 246q120-22 220-6t180-6v86H0z" fill="${g[1]}"/><ellipse cx="318" cy="250" rx="44" ry="11" fill="${n ? '#3C5FA8' : '#7CC7F5'}"/><path d="M296 249h16M320 253h20" stroke="#fff" stroke-width="2" opacity=".7"/>
  ${[[20, 262, '#FF7EB6'], [120, 256, '#FFD94A'], [150, 300, '#FF7EB6'], [250, 292, '#fff'], [382, 288, '#FFD94A'], [60, 304, '#fff']].map(([x, y, f]) => `<path d="M${x} ${y}v10" stroke="${g[2]}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="4.500" fill="${f}"/>`).join('')}</svg>`;
}
function viewPet() {
  if (plain()) { petPart = 'fam'; loadFam(); return `<div class="pad set">${viewFam()}</div>`; }
  const n = fullDays(), nx = GROWTH.find(x => x[0] > n), from = (GROWTH.filter(x => x[0] <= n).pop() || [0])[0];
  if (!S.game.pet) return `<div class="pad set petview"><h1>Your pet</h1><button class="stage" data-do="egg">${eggArt(0)}</button><p style="text-align:center">Your egg is wobbling. Tap it to hatch!</p></div>`;
  const tabs = { park: 'Park', fam: 'Fit Fam', shop: 'Shop', grow: 'Growth' }; if (petPart === 'fam') loadFam();
  return `<div class="park" aria-label="Pet park">${parkScene()}<p class="saying" role="status" hidden></p><button id="parkpet" aria-label="${esc(petName())}. Tap to play"></button></div>
  <div class="pad set petview"><div class="ptop"><div><h1>${esc(petName())}</h1><p class="soft">${PETS[S.game.pet][0]}</p></div>${coin(coins())}<button class="gear" data-tab="settings" aria-label="Settings">${ic('settings')}</button></div>
  ${secondEgg() ? `<button class="second" data-do="second">${eggArt(0)}<span><b>A second egg appeared!</b><small>Hatch it, then keep the pet you like most</small></span></button>` : ''}
  <div class="seg" role="tablist">${Object.entries(tabs).map(([k, t]) => `<button role="tab" data-petpart="${k}" aria-selected="${petPart === k}">${t}</button>`).join('')}</div>
  ${petPart === 'fam' ? viewFam() : petPart === 'park' ? `<button class="fampeek" data-petpart="fam">${ic('heart-handshake', 'chip')}<span><b>Fit Fam</b><small>See how everyone is doing</small></span>${ic('chevron-right')}</button><section><h2>Play together</h2><div class="acts6">${Object.entries(ACTS).map(([k, a]) => `<button data-act="${k}">${ic(a[1])}<b>${a[0]}</b></button>`).join('')}</div></section><section><h2>Tricks</h2><div class="acts6">${Object.entries(MOVES).map(([k, a]) => `<button data-act="${k}">${ic(a[1])}<b>${a[0]}</b></button>`).join('')}</div><p class="soft small">Just for fun. ${esc(petName())} never gets hungry, dirty or sad, and does these things alone too.</p></section>`
    : petPart === 'shop' ? `<section><h2>Pet shop</h2>${shopGrid()}<p class="soft small">Each quest gives ${PAY} FitCoins, and finishing all three gives ${BONUS} more. FitCoins can’t be bought or turned into money.</p></section>`
      : `<section><h2>${days(n)} completed together</h2>${nx ? `<div class="track"><i style="width:${Math.round((n - from) / (nx[0] - from) * 100)}%"></i></div><p class="soft">${days(nx[0] - n)} until ${esc(petName())} ${nx[1]}. Days don’t have to be in a row, and progress is never lost.</p>` : `<p>${esc(petName())} is fully grown and golden!</p>`}<ol class="miles">${GROWTH.map(x => `<li class="${n >= x[0] ? 'done' : x === nx ? 'next' : ''}">${ic(n >= x[0] ? 'check' : 'flag')}<span>${esc(petName())} ${x[1]}</span><small>${days(x[0])}</small></li>`).join('')}</ol><button class="btn quiet" data-do="rename">Change name</button></section>`}</div>`;
}
function shopGrid() {
  const n = fullDays(), bal = coins(), have = owned();
  return `<div class="shop">${[...SHOP, ...(have.includes('scarf') ? [GIFT] : [])].map(([i, name, price]) => { const mine = have.includes(i), on = S.game.on.includes(i); return `<div class="good-item"><div>${petArt({ days: Math.max(1, n), on: [i] })}</div><b>${name}</b>${mine ? `<button class="btn ${on ? '' : 'quiet'}" data-wear="${i}" aria-pressed="${on}">${on ? 'Take off' : i === 'bed' ? 'Use' : 'Wear'}</button>` : `<button class="btn ${bal >= price ? '' : 'quiet'}" data-buy="${i}" ${bal >= price ? '' : 'disabled'}>${coin(price)}</button><small class="soft">${bal >= price ? 'You can buy this' : `${fmt(price - bal)} more to go`}</small>`}</div>`; }).join('')}</div>`;
}
function wear(i) { const slot = ITEM[i][3]; S.game.on = S.game.on.includes(i) ? S.game.on.filter(x => x !== i) : [...S.game.on.filter(x => ITEM[x][3] !== slot), i]; }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset, y = scrollY, again = () => { save(); render(); scrollTo(0, y); };
  if (t.petpart) { petPart = t.petpart; render(); scrollTo(0, y); } else if (t.act) park.play(t.act, true); else if (b.id === 'parkpet') park.poke();
  else if (t.wear) { wear(t.wear); again(); } else if (t.buy) { const i = t.buy; if (S.game.own.includes(i) || coins() < ITEM[i][2]) return; const before = S.game.on; S.game.own = [...S.game.own, i]; wear(i); again(); confetti(); toast(`${ITEM[i][1]} is yours!`, 'Undo', () => { S.game.own = S.game.own.filter(x => x !== i); S.game.on = before.filter(x => owned().includes(x)); save(); render(); }); }
});
