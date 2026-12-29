'use strict';
/* Accounts and saving. The phone always works from its own copy; this keeps the account in step with it. */
const LINK = 'sabay.link'; // { id, name, since, h: { piece: fingerprint } }
let me = null, syncing = false, again = false, syncT, cloudState = 'off'; // off, ok, wait, out
try { me = JSON.parse(localStorage.getItem(LINK)); } catch (e) { me = null; }
const keepLink = () => { try { me ? localStorage.setItem(LINK, JSON.stringify(me)) : localStorage.removeItem(LINK); } catch (e) { /* tried again on the next save */ } };
class ApiError extends Error { constructor(m, s) { super(m); this.status = s; } }
async function api(what, body, ms = 20000) {
  if (self.DEMO && self.FAKE) return self.FAKE(what, body);
  let r; try { r = await fetch('api/' + what, { method: body ? 'POST' : 'GET', headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body), credentials: 'same-origin', signal: AbortSignal.timeout(ms) }); }
  catch (e) { throw new ApiError(navigator.onLine === false ? 'You’re offline. Connect to the internet and try again.' : 'Couldn’t reach the server. Try again.', 0); }
  let j = null; try { j = await r.json(); } catch (e) { /* not our server */ } if (!j) throw new ApiError('Accounts aren’t set up at this address yet.', 404); if (!r.ok) throw new ApiError(j.error || 'Something went wrong.', r.status); return j;
}

/* ---------- pieces ---------- */
const DAYS = ['log', 'plan', 'moves', 'picks', 'water', 'wins', 'menu', 'weights', 'coins'], CORE = ['profile', 'goal', 'move', 'foods', 'recent', 'me', 'dishes', 'nah', 'known', 'game', 'own'];
const isEmpty = x => x == null || (Array.isArray(x) ? !x.length : typeof x === 'object' && !Object.keys(x).length);
function split(s) {
  const o = { core: JSON.stringify(Object.fromEntries(CORE.map(k => [k, s[k]]))) }, d = {};
  for (const f of DAYS) for (const [k, v] of Object.entries(s[f] || {})) if (!isEmpty(v) || (f === 'picks' && v)) (d[k] ??= {})[f] = v; for (const [k, v] of Object.entries(d)) o['d:' + k] = JSON.stringify(v); return o;
}
function join(o) {
  const s = { v: 1, ...JSON.parse(o.core || '{}') }; for (const f of DAYS) s[f] = {};
  for (const [k, v] of Object.entries(o)) if (k.startsWith('d:')) for (const [f, x] of Object.entries(JSON.parse(v))) if (DAYS.includes(f)) s[f][k.slice(2)] = x; return s;
}
function print(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
function mixDay(mine, theirs) { // both phones changed the same day: keep every entry from both
  const a = JSON.parse(mine), b = JSON.parse(theirs), o = { ...b, ...a }; for (const f of ['log', 'moves']) if (a[f] && b[f]) { const ids = new Set(a[f].map(e => e.id)); o[f] = [...a[f], ...b[f].filter(e => !ids.has(e.id))]; }
  if (a.coins && b.coins) o.coins = [...new Set([...a.coins, ...b.coins])];
  if (a.wins && b.wins) o.wins = [...new Set([...a.wins, ...b.wins])]; if (a.water || b.water) o.water = Math.max(a.water || 0, b.water || 0); return JSON.stringify(o);
}
function petOf(a, b, o) { const w = b.pet && (b.second || !a.second) ? b : a.pet ? a : b; return { pet: w.pet, alt: w.alt, second: w.second, name: a.pet === b.pet && !w.second === !o.second ? o.name : w.name }; }
function mixCore(mine, theirs, keep) { // things bought on either phone are never lost
  const a = JSON.parse(mine), b = JSON.parse(theirs), o = keep === 'mine' ? a : b, g = a.game && b.game; if (g) o.game = { ...o.game, start: a.game.start < b.game.start ? a.game.start : b.game.start, own: [...new Set([...a.game.own, ...b.game.own])], ...petOf(a.game, b.game, o.game) }; if (a.own || b.own) { const m = new Map([...(b.own || []), ...(a.own || [])].map(x => [x.id, x])); o.own = [...m.values()]; } return JSON.stringify(o);
}
function take(pieces) { const n = cleanBackup(JSON.stringify({ app: 'sabay', data: join(pieces) })); n.backup = S.backup; n.started = S.started; S = n; localStorage.setItem(KEY, JSON.stringify(S)); }

/* ---------- keeping in step ---------- */
function queueSync(ms = 1500) { if (!me) return; clearTimeout(syncT); syncT = setTimeout(syncNow, ms); }
async function syncNow() {
  if (!me || self.DEMO) return; if (syncing) { again = true; return; } syncing = true; clearTimeout(syncT); let changed = false;
  try {
    for (let turn = 0; turn < 4 && me; turn++) {
      const mine = split(S), put = Object.entries(mine).filter(([k, v]) => me.h[k] !== print(v)).map(([k, v]) => ({ k, v })); for (const k of Object.keys(me.h)) if (!(k in mine) && k !== 'core' && me.h[k] !== print('{}')) put.push({ k, v: '{}' });
      const r = await api('sync', { ver: 18, since: me.since, put: put.slice(0, 400), type: S.profile ? S.profile.type : undefined, card: !S.profile ? undefined : S.game.hide ? null : myCard() }); if (!me) return;
      for (const p of put) if (r.saved.includes(p.k)) me.h[p.k] = print(p.v);
      if (r.got.length) {
        const cur = split(S); let dirty = false;
        for (const { k, v } of r.got) { const local = cur[k], edited = local !== undefined && me.h[k] !== print(local); me.h[k] = print(v); if (local === v) continue; dirty = true; cur[k] = !edited ? v : k === 'core' ? mixCore(local, v, 'mine') : mixDay(local, v); }
        if (dirty) { take(cur); changed = true; }
      }
      me.since = r.rev; keepLink(); const left = Object.entries(split(S)).some(([k, v]) => me.h[k] !== print(v)); if (!left && put.length <= 400) break;
    }
    cloudState = 'ok';
  } catch (e) { cloudState = e.status === 401 ? 'out' : 'wait'; if (e.status === 0 || e.status >= 500) queueSync(60000); }
  syncing = false; if (typeof checkWins === 'function' && S.profile && !S.game.pet) checkWins(); if (again) { again = false; queueSync(300); }
  if (changed && !document.querySelector('dialog[open]')) render(); else { const el = $('#cloudline'); if (el) el.textContent = cloudLine(); }
}
const cloudLine = () => cloudState === 'ok' ? 'Everything is saved to your account.' : cloudState === 'out' ? 'You’ve been logged out. Log in again to keep saving.' : cloudState === 'wait' ? 'Waiting for internet. Your changes are safe on this phone and will be saved later.' : 'Saving…';
addEventListener('online', () => queueSync(200)); document.addEventListener('visibilitychange', () => { if (me) document.hidden ? syncNow() : queueSync(200); });

/* ---------- log in, sign up, reset ---------- */
async function stretch(secret, name) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(secret), 'PBKDF2', false, ['deriveBits']); return [...new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('sabay|' + name.toLowerCase()), iterations: 600000 }, k, 256))].map(x => x.toString(16).padStart(2, '0')).join(''); }
const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; while (s.length < 20) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 248 && s.length < 20) s += A[x % 31]; return s.match(/.{5}/g).join('-'); };
const plainCode = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
async function enter(u) { // attach this phone to an account
  const local = split(S), had = !!S.profile, other = me && me.id !== u.id; me = { id: u.id, name: u.name, since: 0, h: {} }; const r = await api('sync', { ver: 18, since: 0, put: [] }), o = Object.fromEntries(r.got.map(g => [g.k, g.v]));
  for (const g of r.got) me.h[g.k] = print(g.v); me.since = r.rev;
  if (other) S = blank(); const all = { ...o }; if (!other && had) for (const [k, v] of Object.entries(local)) all[k] = k === 'core' ? o.core && JSON.parse(o.core).profile ? mixCore(v, o.core, 'theirs') : v : o[k] ? mixDay(v, o[k]) : v;
  if (all.core) take(all); keepLink(); cloudState = 'ok'; queueSync(100);
}
let gate = 'signup', noAccount = false; try { noAccount = localStorage.getItem('sabay.solo') === '1'; } catch (e) { /* ask again next time */ }
const needsGate = () => !me && !noAccount && !S.profile && !self.DEMO;
function viewGate() {
  const up = gate === 'signup', rs = gate === 'reset';
  return `<div class="cloth gate">${plate({ s: 'in', eaten: 80, target: 100 }).replace(/<div class="mid">.*?<\/div>/s, '<div class="mid"><b>Sabay</b></div>').replace(/aria-label="[^"]*"/, 'aria-label="Sabay"')}</div><div class="pad" style="padding-top:1.5rem">${gateForm(up, rs)}${S.profile ? '' : '<button class="link" data-do="solo" style="margin-top:.5rem">Use it without an account</button>'}</div>`;
}
const gateForm = (up, rs) => `<form id="lf" class="stack" novalidate><div><h1>${up ? 'Create your account' : rs ? 'Reset your password' : 'Log in'}</h1><p class="soft" style="margin-top:.375rem">${up ? 'Your meals, goals and progress are saved to it, so they survive updates and new phones.' : rs ? 'Use the recovery code you saved when you signed up.' : 'Welcome back.'}</p></div>
  <div class="field"><label for="lu">Username</label><input id="lu" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="24"></div>
  ${rs ? '<div class="field"><label for="lr">Recovery code</label><input id="lr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"></div>' : ''}
  <div class="field"><label for="lp">${rs ? 'New password' : 'Password'}</label><input id="lp" type="password" autocomplete="${up || rs ? 'new-password' : 'current-password'}">${up || rs ? '<p class="soft small" style="margin-top:.375rem">At least 8 characters. Don’t reuse one from another site.</p>' : ''}</div>
  <p class="err" role="alert" hidden></p><button class="btn">${up ? 'Create account' : rs ? 'Reset and log in' : 'Log in'}</button>
  <div class="acts">${up ? '<button type="button" class="link" data-gate="login">I already have an account</button>' : `<button type="button" class="link" data-gate="signup">Create an account</button>${rs ? '<button type="button" class="link" data-gate="login">Back to log in</button>' : '<button type="button" class="link" data-gate="reset">Forgot password?</button>'}`}</div></form>`;
function openGate(which) { gate = which; sheet(gateForm(which === 'signup', which === 'reset'), 'Your account'); }
function showCode(code) {
  const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">Save your recovery code</h1><p>If you forget your password, this is the only way back in. Take a screenshot or keep it in your notes.</p><p class="code">${code}</p><button class="btn quiet" id="cp">Copy code</button><button class="btn" id="ok">I saved it</button></div>`, 'Recovery code');
  $('#cp', d).onclick = async () => { try { await navigator.clipboard.writeText(code); toast('Copied'); } catch (e) { toast('Press and hold the code to copy it.'); } }; $('#ok', d).onclick = () => { d.close(); render(); };
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'lf') return; e.preventDefault(); const f = e.target, er = $('.err', f), b = $('.btn', f), was = b.textContent, bad = m => { er.textContent = m; er.hidden = false; b.disabled = false; b.textContent = was; };
  const name = $('#lu', f).value.trim(), pw = $('#lp', f).value, up = gate === 'signup', rs = gate === 'reset'; if (!/^[a-z0-9_.-]{3,24}$/i.test(name)) return bad('Usernames have 3 to 24 letters, numbers, dots or dashes.'); if (pw.length < (up || rs ? 8 : 1)) return bad(up || rs ? 'Use at least 8 characters for the password.' : 'Enter your password.');
  if (up && pw.toLowerCase() === name.toLowerCase()) return bad('Choose a password that isn’t your username.'); const old = rs ? plainCode($('#lr', f).value) : ''; if (rs && old.length !== 20) return bad('The recovery code has 20 letters and numbers.');
  b.disabled = true; b.textContent = 'One moment…';
  try {
    const code = up || rs ? newCode() : '', body = { name, key: await stretch(pw, name) }; if (up) body.rec = await stretch(plainCode(code), name); if (rs) { body.rec = await stretch(old, name); body.newrec = await stretch(plainCode(code), name); }
    const u = await api(gate, body); await enter(u); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); if ($('#sheet').open) $('#sheet').close(); day = today(); go('today'); if (code) showCode(code); else toast(`Logged in as ${u.name}`);
  } catch (x) { bad(x instanceof ApiError ? x.message : 'This browser can’t log in securely. Open the app from its https address.'); }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-gate]'); if (!b) return; gate = b.dataset.gate; if ($('#sheet').open) openGate(gate); else { const n = $('#lu') ? $('#lu').value : ''; render(); if ($('#lu')) $('#lu').value = n; } });
async function logout() {
  await syncNow(); if (cloudState !== 'ok') { const d = sheet('<div class="stack"><h1 style="font-size:1.5rem">Some changes aren’t saved yet</h1><p>Connect to the internet first, so nothing is lost. If you log out now, changes made since your last save will be gone.</p><button class="btn" id="no">Stay logged in</button><button class="btn risk" id="yes">Log out anyway</button></div>', 'Log out'); $('#no', d).onclick = () => d.close(); $('#yes', d).onclick = () => { d.close(); leave(); }; return; } leave();
}
async function leave() { if (pushOn) await pushStop(true); try { await api('logout', {}); } catch (e) { /* offline: the phone forgets it anyway */ } forget(); toast('Logged out'); }
function forget() { me = null; FAM = null; try { localStorage.removeItem('sabay.fam'); } catch (e) { /* fine */ } keepLink(); cloudState = 'off'; S = blank(); save(); gate = 'login'; noAccount = false; try { localStorage.removeItem('sabay.solo'); } catch (e) { /* fine */ } if ($('#sheet').open) $('#sheet').close(); skipInstall = true; go('today'); }
const accountCard = () => self.DEMO ? '' : me ? `<section><h2>Account</h2><p>Logged in as <strong>${esc(me.name)}</strong></p><p class="soft" id="cloudline">${cloudLine()}</p>${cloudState === 'out' ? '<button class="btn" data-do="relog">Log in again</button>' : ''}<button class="btn quiet" data-do="logout">Log out</button></section>`
  : '<section><h2>Account</h2><p class="soft">You’re not logged in, so your data is only on this phone.</p><button class="btn" data-do="signup">Create an account</button><button class="btn quiet" data-do="relog">Log in</button></section>';
function wipeAll() {
  const d = sheet(`<div class="stack"><h1 style="font-size:1.5rem">Delete everything?</h1><p>${me ? 'Your account, log, foods and details will be erased from the server and this phone.' : 'Your log, foods and details will be erased from this phone.'} Only a backup file can bring them back.</p><button class="btn risk" id="yes">Delete everything</button><button class="btn" id="no">Keep my data</button></div>`, 'Delete everything'); $('#no', d).onclick = () => d.close();
  $('#yes', d).onclick = async () => { if (me) try { await api('erase', {}); } catch (e) { toast(e.message); return; } forget(); };
}
if (me && !self.DEMO) { queueSync(400); if (pushOn) setTimeout(() => pushStart(true), 4000); } // keeps the time zone right
