'use strict';

/* ---------- constants and small helpers ---------- */
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const CATS = ['Singapore', 'Protein', 'Carbs', 'Dairy & drinks', 'Fruit & veg', 'Fats & extras'];
const STARTER = { kcal: 2300, p: 150, c: 260, f: 70 };

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const shiftMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const r1 = n => Math.round(n * 10) / 10;
const fmt = n => { const v = r1(n); return Number.isInteger(v) ? String(v) : v.toFixed(1); };
const kfmt = n => Math.round(n).toLocaleString('en-GB');
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const clone = o => JSON.parse(JSON.stringify(o));
const uid8 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dayName = (s, o) => parseYmd(s).toLocaleDateString('en-GB', o);
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

function mealByTime() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'Breakfast';
  if (h >= 11 && h < 15) return 'Lunch';
  if (h >= 15 && h < 17) return 'Snacks';
  if (h >= 17 && h < 22) return 'Dinner';
  return 'Snacks';
}

/* ---------- illustrations: small flat food drawings on pastel tiles ---------- */
const ILL = {
  egg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 25c-1-9 6-16 15-16 8 0 15 4 15 12 0 5 3 7 1 12-2 6-9 8-15 7-4-1-7 2-11-1-4-3-4-8-5-14z" fill="#fff"/><circle cx="24" cy="26" r="8" fill="#ffc53d"/><ellipse cx="21" cy="23" rx="2.6" ry="1.8" fill="#fff" opacity=".65" transform="rotate(-25 21 23)"/></svg>',
  bowl: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 12c-2-3 2-5 0-8M21 12c-2-3 2-5 0-8M29 12c-2-3 2-5 0-8" fill="none" stroke="#b6c3d6" stroke-width="2" stroke-linecap="round" transform="translate(2 0)"/><path d="M9 24c1-6 7-9 15-9s14 3 15 9z" fill="#fff"/><path d="M5 24h38c0 10-8 18-19 18S5 34 5 24z" fill="#ff8a5b"/><path d="M12 31c4 2 20 2 24 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".5"/></svg>',
  sg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 5l10 16M35 3l9 15" stroke="#8a5a3c" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M9 24c1-6 7-9 15-9s14 3 15 9z" fill="#fff"/><path d="M5 24h38c0 10-8 18-19 18S5 34 5 24z" fill="#ff6f7d"/><path d="M12 31c4 2 20 2 24 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".5"/></svg>',
  plate: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 7v8a3 3 0 0 0 6 0V7M10 7v34" fill="none" stroke="#8a97ad" stroke-width="2.2" stroke-linecap="round"/><path d="M41 7c-3 3-4 8-4 15h4zM41 22v19" fill="#8a97ad" stroke="#8a97ad" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="25" cy="24" r="12" fill="#fff"/><circle cx="25" cy="24" r="7.5" fill="#8fdcb4"/><path d="M21 22c2-3 6-3 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>',
  apple: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 15c-5-4-15-2-15 10 0 10 7 18 12 18 2 0 2-1 3-1s1 1 3 1c5 0 12-8 12-18 0-12-10-14-15-10z" fill="#ff6b6b"/><path d="M24 15c0-4 1-7 4-9" stroke="#8a5a3c" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M28 10c3-4 8-4 10-3-1 4-5 6-10 3z" fill="#4cc38a"/><path d="M14 24c0-4 2-6 4-6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/></svg>',
  drum: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M29 29l11 11" stroke="#f6efe4" stroke-width="5" stroke-linecap="round"/><circle cx="41.5" cy="37" r="3.2" fill="#f6efe4"/><circle cx="37" cy="41.5" r="3.2" fill="#f6efe4"/><ellipse cx="20" cy="20" rx="14" ry="11" transform="rotate(45 20 20)" fill="#e8883a"/><ellipse cx="15" cy="14" rx="5" ry="2.6" transform="rotate(45 15 14)" fill="#fff" opacity=".35"/></svg>',
  bread: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 20c-3-7 2-12 8-12h14c6 0 11 5 8 12v17c0 3-2 5-5 5H14c-3 0-5-2-5-5z" fill="#f2b15e"/><path d="M14 20c-1-3 1-6 4-6h12c3 0 5 3 4 6v17H14z" fill="#fde3b0"/><circle cx="22" cy="26" r="1.4" fill="#f2b15e"/><circle cx="29" cy="31" r="1.4" fill="#f2b15e"/><circle cx="23" cy="34" r="1.4" fill="#f2b15e"/></svg>',
  cup: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M29 12l4-8h8" stroke="#ff6b8b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 13h28l-3 29H13z" fill="#fff"/><path d="M11.2 24h25.6l-2 18H13.2z" fill="#7cc8ff"/><rect x="8" y="10" width="32" height="5" rx="2.5" fill="#ffc53d"/><circle cx="20" cy="32" r="2.6" fill="#18263c" opacity=".75"/><circle cx="28" cy="35" r="2.6" fill="#18263c" opacity=".75"/><circle cx="26" cy="29" r="2.2" fill="#18263c" opacity=".75"/></svg>',
  orange: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="17" fill="#ffa62b"/><circle cx="24" cy="25" r="14" fill="#ffd27a"/><g stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M24 11v28M12 18l24 14M12 32l24-14"/></g><circle cx="24" cy="25" r="2" fill="#fff"/><path d="M35 8c3-3 8-3 9-1-1 4-6 6-9 1z" fill="#4cc38a"/></svg>',
  avocado: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4c-7 0-11 10-11 17 0 8-4 10-4 16 0 5 6 8 15 8s15-3 15-8c0-6-4-8-4-16 0-7-4-17-11-17z" fill="#4f9d45"/><path d="M24 9c-5 0-8 8-8 13 0 7-3 9-3 14 0 3 4 5 11 5s11-2 11-5c0-5-3-7-3-14 0-5-3-13-8-13z" fill="#ddee9b"/><circle cx="24" cy="33" r="6.5" fill="#9a6240"/><circle cx="22" cy="31" r="1.8" fill="#fff" opacity=".35"/></svg>',
  scale: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="34" rx="10" fill="#7b8cff"/><path d="M13 25a11 11 0 0 1 22 0z" fill="#fff"/><path d="M24 25l5-8" stroke="#ff6b6b" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="25" r="2.2" fill="#ff6b6b"/><rect x="14" y="31" width="20" height="5" rx="2.5" fill="#fff" opacity=".4"/></svg>',
  target: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="22" cy="26" r="17" fill="#ff7a66"/><circle cx="22" cy="26" r="12.5" fill="#fff"/><circle cx="22" cy="26" r="8" fill="#ff7a66"/><circle cx="22" cy="26" r="3.5" fill="#fff"/><path d="M22 26L40 8" stroke="#8a5a3c" stroke-width="2.6" stroke-linecap="round"/><path d="M36 5l-1 8 8-1z" fill="#ffc53d"/></svg>',
  sheet: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="5" width="32" height="38" rx="6" fill="#fff"/><path d="M8 11a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v4H8z" fill="#4cc38a"/><path d="M15 23h18M15 30h18M15 37h10M24 17v26" stroke="#9fb3c8" stroke-width="2" stroke-linecap="round"/></svg>',
  bolt: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M28 4L11 27h11l-3 17 19-26H26z" fill="#ffc53d"/></svg>',
};
const tile = (name, tone, size = '') => `<span class="tile t-${tone} ${size}">${ILL[name]}</span>`;
const CAT_ILL = { Singapore: ['sg', 'r'], Protein: ['drum', 'o'], Carbs: ['bread', 'y'], 'Dairy & drinks': ['cup', 'b'], 'Fruit & veg': ['orange', 'p'], 'Fats & extras': ['avocado', 'g'] };
const catTile = (cat, size) => { const [n, t] = CAT_ILL[cat] || ['plate', 'g']; return tile(n, t, size); };
const MEAL_ILL = { Breakfast: ['egg', 'y'], Lunch: ['bowl', 'o'], Dinner: ['plate', 'g'], Snacks: ['apple', 'r'] };
const mealTile = m => tile(...MEAL_ILL[m]);

/* ---------- state ---------- */
const S = {
  tab: 'log',
  date: ymd(new Date()),
  today: ymd(new Date()),
  db: null,
  uid: null,
  sync: 'connecting', // connecting | ok | slow | off
  builtin: [],
  builtinFailed: false,
  mine: {},      // user food docs by id (own foods and edits of built-in ones)
  days: {},      // date -> day doc {date, entries, kcal, p, c, f}
  usage: [],     // recently used foods, newest first
  goals: [],     // goal changes, newest first
  weights: [],   // weigh-ins {date, kg}, newest first
  wDraft: null,  // {date, value} while the weight box is being typed in
  mode: window.claude && window.claude.use ? 'claude' : 'firebase', // inside Claude, or hosted on its own with Firebase
  email: null, authChecked: false, authView: 'signin', authBusy: false, authEmail: '', needsSetup: false, auth: null, fdb: null,
  openRow: null, // entry id whose delete button is showing
  combos: [],    // saved meal combos, newest first
  dl: null,      // downloads capability, when this view has it
  exporting: false,
  wRange: 90,    // days shown on the weight chart; 0 = all
  foodQ: '',
  foodCat: 'All',
  goalsReady: false,
};
let sheet = null; // {kind, ...} while a sheet is open

/* ---------- foods ---------- */
let _foods = null, _foodMap = null;
function foods() {
  if (_foods) return _foods;
  const m = new Map();
  for (const b of S.builtin) m.set(b.id, { ...b, src: 'built' });
  for (const [id, u] of Object.entries(S.mine)) {
    const base = m.get(id);
    m.set(id, { ...(base || {}), ...u, id, src: base ? 'edited' : 'mine', cat: u.cat || base?.cat || 'Mine' });
  }
  _foods = [...m.values()];
  _foodMap = m;
  return _foods;
}
const foodById = id => { foods(); return _foodMap.get(id); };
const dropFoodCache = () => { _foods = null; _foodMap = null; };
const isMeasured = f => f.unit === 'g' || f.unit === 'ml';
const perLabel = f => `${fmt(f.per)} ${f.unit}`;

function plural(unit, q) {
  if (q === 1 || /^(g|ml|kg|oz|tsp|tbsp)$/.test(unit) || /s$/.test(unit)) return unit;
  if (/(ch|sh|x)$/.test(unit)) return unit + 'es';
  return unit + 's';
}
const qtyLabel = (q, unit) => `${fmt(q)} ${plural(unit, q)}`;

function macrosFor(base, qty) {
  const k = qty / (base.per || 1);
  return { kcal: r1(base.kcal * k), p: r1(base.p * k), c: r1(base.c * k), f: r1(base.f * k) };
}
function totals(list) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const e of list) { t.kcal += e.kcal; t.p += e.p; t.c += e.c; t.f += e.f; }
  return { kcal: r1(t.kcal), p: r1(t.p), c: r1(t.c), f: r1(t.f) };
}

function searchFoods(q, cat, limit) {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
  let list = foods();
  if (cat === 'Mine') list = list.filter(f => f.src !== 'built');
  else if (cat && cat !== 'All' && cat !== 'Recent') list = list.filter(f => f.cat === cat);
  if (toks.length) {
    list = list.map(f => {
      const n = f.name.toLowerCase();
      const hay = n + ' ' + String(f.cat).toLowerCase();
      let s = 0;
      for (const t of toks) {
        if (!hay.includes(t)) return null;
        s += n.startsWith(t) ? 0 : n.includes(' ' + t) ? 1 : 2;
      }
      return { f, s };
    }).filter(Boolean).sort((a, b) => a.s - b.s || a.f.name.localeCompare(b.f.name)).map(x => x.f);
  } else {
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  }
  return limit ? list.slice(0, limit) : list;
}

function recentFoods() {
  const out = [];
  for (const u of S.usage) { const f = foodById(u.foodId); if (f) out.push({ f, qty: u.qty }); }
  return out;
}
const lastQty = id => S.usage.find(u => u.foodId === id)?.qty;

/* ---------- goals ---------- */
function goalFor(date) {
  const g = S.goals.find(x => x.from <= date) || S.goals[S.goals.length - 1];
  return g ? { ...g, starter: false } : { ...STARTER, from: null, starter: true };
}
const kcalFromMacros = g => Math.round(4 * g.p + 4 * g.c + 9 * g.f);

/* ---------- data layer ---------- */
const col = name => S.db.collection(`data/users/${S.uid}/lists/${name}`);
let chain = Promise.resolve();
const enqueue = fn => { const p = chain.then(fn); chain = p.catch(() => {}); return p; };
let liveTimer = null;

function markLive(fromCache) {
  if (!fromCache && S.sync !== 'ok') { S.sync = 'ok'; clearTimeout(liveTimer); renderTop(); }
}
function onSubError() { S.sync = 'off'; renderTop(); scheduleRender(); }

let unDay = null, subDate = null;
function subscribeDay(date) {
  if (!S.db || subDate === date) return;
  if (unDay) unDay();
  subDate = date;
  unDay = col('days').doc(date).onSnapshot(snap => {
    if (snap.exists) S.days[date] = snap.data(); else delete S.days[date];
    markLive(snap.metadata.fromCache);
    scheduleRender();
  }, onSubError);
}

async function initData() {
  if (S.mode === 'firebase') return initFirebase();
  let user = null;
  try { user = await window.claude?.use?.('user'); } catch (e) { /* none */ }
  try { S.uid = user ? await user.id() : null; } catch (e) { S.uid = null; }
  if (S.uid) { try { S.db = await window.claude.use('db'); } catch (e) { S.db = null; } }
  if (!S.db) { S.sync = 'off'; S.goalsReady = true; renderTop(); scheduleRender(); return; }

  subscribeAll();
}

function subscribeAll() {
  liveTimer = setTimeout(() => { if (S.sync === 'connecting') { S.sync = 'slow'; renderTop(); } }, 10000);

  col('foods').onSnapshot(snap => {
    S.mine = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
    dropFoodCache(); markLive(snap.metadata.fromCache); scheduleRender(); refreshSheetList();
  }, onSubError);
  col('usage').orderBy('last', 'desc').limit(30).onSnapshot(snap => {
    S.usage = snap.docs.map(d => d.data());
    markLive(snap.metadata.fromCache); scheduleRender(); refreshSheetList();
  }, onSubError);
  col('goals').orderBy('from', 'desc').limit(200).onSnapshot(snap => {
    S.goals = snap.docs.map(d => ({ ...d.data() }));
    S.goalsReady = true;
    markLive(snap.metadata.fromCache); scheduleRender();
  }, onSubError);
  col('weights').orderBy('date', 'desc').limit(400).onSnapshot(snap => {
    S.weights = snap.docs.map(d => ({ ...d.data() }));
    markLive(snap.metadata.fromCache); scheduleRender();
  }, onSubError);
  col('combos').orderBy('t', 'desc').limit(100).onSnapshot(snap => {
    S.combos = snap.docs.map(d => d.data());
    markLive(snap.metadata.fromCache); scheduleRender(); refreshSheetList();
  }, onSubError);
  col('days').orderBy('date', 'desc').limit(14).onSnapshot(snap => {
    for (const ch of snap.docChanges()) {
      if (ch.type === 'removed') delete S.days[ch.doc.id]; else S.days[ch.doc.id] = ch.doc.data();
    }
    markLive(snap.metadata.fromCache); scheduleRender();
  }, onSubError);
  subscribeDay(S.date);
}

/* ---------- Firebase (when the page is hosted on its own) ---------- */
async function initFirebase() {
  const cfg = window.FIREBASE_CONFIG;
  if (!window.firebase || !cfg || !cfg.apiKey || /^PASTE/i.test(cfg.apiKey)) { S.needsSetup = true; S.sync = 'off'; S.goalsReady = true; render(); return; }
  try {
    window.firebase.initializeApp(cfg);
    S.auth = window.firebase.auth();
    const f = window.firebase.firestore();
    try { f.settings({ ignoreUndefinedProperties: true }); } catch (e) { /* already set */ }
    try { await f.enablePersistence({ synchronizeTabs: true }); } catch (e) { /* works without it, just not offline */ }
    S.fdb = f;
  } catch (e) { S.needsSetup = true; S.sync = 'off'; S.goalsReady = true; render(); return; }
  S.auth.onAuthStateChanged(user => {
    S.authChecked = true;
    if (user) {
      const first = !S.uid;
      S.uid = user.uid; S.email = user.email || ''; S.db = S.fdb;
      if (first) subscribeAll();
      render();
    } else {
      if (S.uid) { location.reload(); return; }
      S.uid = null; render();
    }
  });
}

function authError(e) {
  switch (e && e.code) {
    case 'auth/invalid-credential': case 'auth/wrong-password': case 'auth/user-not-found': case 'auth/invalid-login-credentials': return 'Wrong email or password.';
    case 'auth/email-already-in-use': return 'That email already has an account. Sign in instead.';
    case 'auth/weak-password': return 'Choose a password with at least 6 characters.';
    case 'auth/invalid-email': return 'That email address does not look right.';
    case 'auth/network-request-failed': return 'Can not reach the internet. Try again.';
    case 'auth/too-many-requests': return 'Too many attempts. Wait a minute and try again.';
    case 'auth/operation-not-allowed': return 'Email sign-in is switched off in your Firebase project.';
    default: return 'Could not sign in. Try again.';
  }
}
function setAuthMsg(msg, good) {
  const el = $('#automsg'); if (!el) return;
  el.textContent = msg; el.className = 'automsg' + (good ? ' good' : '');
}
async function doAuth() {
  if (S.authBusy || !S.auth) return;
  const email = $('#ae').value.trim(), pw = $('#ap').value;
  S.authEmail = email;
  if (!email || !pw) return setAuthMsg('Enter your email and password.');
  S.authBusy = true; $('#asubmit').disabled = true; setAuthMsg('');
  try {
    if (S.authView === 'signup') await S.auth.createUserWithEmailAndPassword(email, pw);
    else await S.auth.signInWithEmailAndPassword(email, pw);
  } catch (e) { setAuthMsg(authError(e)); }
  S.authBusy = false; const b = $('#asubmit'); if (b) b.disabled = false;
}
async function resetPassword() {
  const email = $('#ae').value.trim();
  if (!email) return setAuthMsg('Type your email above first.');
  try { await S.auth.sendPasswordResetEmail(email); setAuthMsg('Reset email sent. Check your inbox.', true); }
  catch (e) { setAuthMsg(authError(e)); }
}
function viewAuth() {
  if (S.needsSetup) {
    return `<section class="card auth"><div class="auth-hero">${tile('target', 'r', 'xl')}<div><h2>Almost there</h2><p class="sub">Firebase is not set up yet.</p></div></div>
      <p class="hint">Open <b>firebase-config.js</b>, paste in your project's settings, and upload it again. The setup guide has the steps.</p></section>`;
  }
  if (!S.authChecked) return `<section class="card auth"><div class="auth-hero">${tile('plate', 'g', 'xl')}<div><h2>Macro log</h2><p class="sub">Loading…</p></div></div></section>`;
  const up = S.authView === 'signup';
  return `<section class="card auth"><div class="auth-hero">${tile('plate', 'g', 'xl')}<div><h2>Macro log</h2><p class="sub">${up ? 'Create your account to sync across devices.' : 'Sign in to sync across devices.'}</p></div></div>
    <form id="authform" novalidate>
      <label class="field"><span>Email</span><input id="ae" type="email" inputmode="email" autocomplete="username" autocapitalize="none" value="${esc(S.authEmail)}"></label>
      <label class="field"><span>Password</span><input id="ap" type="password" autocomplete="${up ? 'new-password' : 'current-password'}"></label>
      <div class="automsg" id="automsg" role="alert"></div>
      <button type="submit" class="btn primary block" id="asubmit">${up ? 'Create account' : 'Sign in'}</button>
    </form>
    <div class="authlinks"><button type="button" data-act="authswitch">${up ? 'I already have an account' : 'Create an account'}</button>${up ? '' : '<button type="button" data-act="authreset">Forgot password?</button>'}</div></section>`;
}
function accountCard() {
  if (S.mode !== 'firebase' || !S.uid) return '';
  return `<div class="section-t">Account</div>
    <section class="card exp"><span class="tile t-b xl"><svg viewBox="0 0 24 24" fill="none" stroke="#3a86f5" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/></svg></span>
      <div><h2>Signed in</h2><p class="sub">${esc(S.email)}</p><button type="button" class="btn" data-act="signout">Sign out</button></div></section>`;
}

async function writeDay(date, entries) {
  const doc = entries.length ? { date, entries, ...totals(entries) } : null;
  if (S.db) {
    const ref = col('days').doc(date);
    await withTimeout(doc ? ref.set(doc) : ref.delete(), 15000);
  } else {
    if (doc) S.days[date] = doc; else delete S.days[date];
    scheduleRender();
  }
}

function mutateDay(date, fn) {
  return enqueue(async () => {
    let base = null;
    if (S.db) {
      try {
        const s = await withTimeout(col('days').doc(date).get(), 8000);
        if (s.exists) base = s.data().entries; else if (!s.metadata.fromCache) base = [];
      } catch (e) { /* use what is on screen */ }
    }
    if (!base) base = S.days[date]?.entries || [];
    const entries = clone(base);
    fn(entries);
    await writeDay(date, entries);
  }).catch(e => { toast(e.message === 'timeout' ? 'Saving is slow. Check your connection.' : 'Could not save that change.'); });
}

function touchUsage(foodId, qty) {
  const rec = { foodId, last: Date.now(), qty };
  if (S.db) {
    enqueue(() => withTimeout(col('usage').doc(foodId).set(rec), 15000)).catch(() => {});
  } else {
    S.usage = [rec, ...S.usage.filter(u => u.foodId !== foodId)].slice(0, 30);
  }
}

function saveFoodDoc(id, data) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('foods').doc(id).set(data), 15000);
    else { S.mine[id] = data; dropFoodCache(); scheduleRender(); refreshSheetList(); }
  }).catch(() => toast('Could not save that food.'));
}
function deleteFoodDoc(id) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('foods').doc(id).delete(), 15000);
    else { delete S.mine[id]; dropFoodCache(); scheduleRender(); refreshSheetList(); }
  }).catch(() => toast('Could not delete that food.'));
}
function saveGoalDoc(g) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('goals').doc(g.from).set(g), 15000);
    else { S.goals = [g, ...S.goals.filter(x => x.from !== g.from)].sort((a, b) => b.from.localeCompare(a.from)); scheduleRender(); }
  }).catch(() => toast('Could not save goals.'));
}
function deleteGoalDoc(from) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('goals').doc(from).delete(), 15000);
    else { S.goals = S.goals.filter(x => x.from !== from); scheduleRender(); }
  }).catch(() => toast('Could not delete that change.'));
}
function saveComboDoc(c) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('combos').doc(c.id).set(c), 15000);
    else { S.combos = [c, ...S.combos.filter(x => x.id !== c.id)]; scheduleRender(); refreshSheetList(); }
  }).catch(() => toast('Could not save that combo.'));
}
function deleteComboDoc(id) {
  return enqueue(async () => {
    if (S.db) await withTimeout(col('combos').doc(id).delete(), 15000);
    else { S.combos = S.combos.filter(x => x.id !== id); scheduleRender(); refreshSheetList(); }
  }).catch(() => toast('Could not delete that combo.'));
}
function saveWeight(date, kg) { // kg null removes the weigh-in
  return enqueue(async () => {
    if (S.db) {
      const ref = col('weights').doc(date);
      await withTimeout(kg == null ? ref.delete() : ref.set({ date, kg, t: Date.now() }), 15000);
    } else {
      S.weights = S.weights.filter(w => w.date !== date);
      if (kg != null) S.weights.push({ date, kg, t: Date.now() });
      S.weights.sort((a, b) => b.date.localeCompare(a.date));
      scheduleRender();
    }
  }).catch(() => toast('Could not save that weight.'));
}

/* ---------- entries ---------- */
function makeEntry(meal, name, foodId, unit, qty, base) {
  return { id: 'e' + uid8(), meal, name, foodId, unit, qty, base, ...macrosFor(base, qty), t: Date.now() };
}
function logFood(date, meal, food, qty) {
  const base = { per: food.per, kcal: food.kcal, p: food.p, c: food.c, f: food.f };
  const e = makeEntry(meal, food.name, food.id, food.unit, qty, base);
  touchUsage(food.id, qty);
  return mutateDay(date, arr => arr.push(e));
}
function logQuick(date, meal, name, m) {
  const base = { per: 1, kcal: m.kcal, p: m.p, c: m.c, f: m.f };
  const e = makeEntry(meal, name || 'Quick add', null, 'entry', 1, base);
  return mutateDay(date, arr => arr.push(e));
}
function updateEntry(date, id, patch) {
  return mutateDay(date, arr => {
    const i = arr.findIndex(e => e.id === id);
    if (i < 0) return;
    const e = { ...arr[i], ...patch };
    Object.assign(e, macrosFor(e.base, e.qty));
    arr[i] = e;
  });
}
function removeEntry(date, id) {
  return mutateDay(date, arr => { const i = arr.findIndex(e => e.id === id); if (i >= 0) arr.splice(i, 1); });
}

/* ---------- combos ---------- */
const comboTotals = c => totals(c.items.map(i => macrosFor(i.base, i.qty)));
function logCombo(date, meal, combo) {
  const es = combo.items.map(i => makeEntry(meal, i.name, i.foodId, i.unit, i.qty, i.base));
  combo.items.forEach(i => { if (i.foodId) touchUsage(i.foodId, i.qty); });
  return mutateDay(date, arr => arr.push(...es));
}
const itemLine = i => (i.unit === 'entry' ? i.name : `${i.name}, ${qtyLabel(i.qty, i.unit)}`);

/* ---------- rendering: shell ---------- */
let rafId = 0;
function scheduleRender() { if (!rafId) rafId = requestAnimationFrame(() => { rafId = 0; render(); }); }

const ICON = {
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="4"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
};

let lastTop = '';
function setTop(html) { if (html === lastTop) return; lastTop = html; $('#top').innerHTML = html; }
function renderTop() {
  const syncTxt = { ok: 'Synced', connecting: 'Connecting', slow: 'Slow', off: 'Not saving' }[S.sync];
  const syncEl = `<span class="sync ${S.sync}" title="${S.sync === 'off' ? 'Changes are not being saved' : ''}"><i></i>${syncTxt}</span>`;
  if (S.tab === 'log') {
    const isToday = S.date === S.today;
    const label = isToday ? 'Today' : dayName(S.date, { weekday: 'long' });
    const sub = dayName(S.date, { day: 'numeric', month: 'short', year: 'numeric' });
    setTop(`
      <div class="datenav">
        <button type="button" class="step" data-act="prevday" aria-label="Previous day">${ICON.left}</button>
        <button type="button" class="datebtn" data-act="calendar" aria-label="Open calendar. Showing ${esc(label)}, ${esc(sub)}">
          <span><b>${esc(label)}</b><small>${esc(sub)}</small></span><span class="cal-ico">${ICON.cal}</span>
        </button>
        <button type="button" class="step" data-act="nextday" aria-label="Next day">${ICON.right}</button>
      </div>${syncEl}`);
  } else {
    const title = S.tab === 'foods' ? 'Foods' : 'Goals';
    const act = S.tab === 'foods' ? '<button type="button" class="pill-btn" data-act="newfood">New food</button>' : syncEl;
    setTop(`<h1>${title}</h1>${act}`);
  }
}

function renderNav() {
  document.querySelectorAll('#tabs button').forEach(b => {
    if (b.dataset.tab === S.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

function render() {
  if (S.mode === 'firebase' && (S.needsSetup || !S.uid)) {
    document.body.classList.add('authing');
    setTop('<h1>Macro log</h1>');
    if (!$('#authform') || S.needsSetup || !S.authChecked) $('#view').innerHTML = viewAuth();
    return;
  }
  document.body.classList.remove('authing');
  renderNav();
  if (S.tab === 'log') {
    renderTop();
    const act = document.activeElement;
    const keepFocus = act && act.id === 'wk';
    const ss = keepFocus ? act.selectionStart : 0, se = keepFocus ? act.selectionEnd : 0;
    $('#view').innerHTML = viewLog();
    if (keepFocus) { const n = $('#wk'); if (n) { n.focus(); try { n.setSelectionRange(ss, se); } catch (e) { /* ignore */ } } }
  }
  else if (S.tab === 'foods') { if (!$('#flist')) { renderTop(); buildFoodsShell(); } renderFoodsList(); }
  else { renderTop(); $('#view').innerHTML = viewGoals(); }
}

function setTab(tab) {
  S.tab = tab; S.openRow = null;
  if (tab !== 'foods') $('#view').innerHTML = '';
  renderNav(); renderTop();
  if (tab === 'foods') { buildFoodsShell(); renderFoodsList(); } else render();
  window.scrollTo(0, 0);
}

function setDate(date) {
  S.date = date; S.openRow = null;
  subscribeDay(date);
  render();
}

/* ---------- views ---------- */
function cheerLine(t, gd, count) {
  const pct = gd.kcal ? t.kcal / gd.kcal * 100 : 0;
  if (!count) return 'Nothing logged yet. Start with a meal.';
  if (gd.p && t.p >= gd.p && pct <= 105) return 'Protein goal reached.';
  if (pct < 50) return 'Good start.';
  if (pct < 90) return 'Going well.';
  if (pct <= 105) return 'Right on target.';
  return 'A bit over goal today.';
}

function viewLog() {
  const day = S.days[S.date];
  const entries = day?.entries || [];
  const t = totals(entries);
  const gd = goalFor(S.date);
  const left = Math.round(gd.kcal - t.kcal);
  const pct = gd.kcal ? t.kcal / gd.kcal * 100 : 0;
  const over = left < 0;
  const C = 2 * Math.PI * 50;
  const dash = Math.min(100, pct) / 100 * C;
  const ring = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rt" cx="60" cy="60" r="50"/>${dash > 1 ? `<circle class="rv${over ? ' over' : ''}" cx="60" cy="60" r="50" stroke-dasharray="${dash.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}</svg>`;

  const mcard = (key, label, icon, tone) => {
    const g = gd[key], v = t[key];
    const w = g ? Math.min(100, v / g * 100) : 0;
    return `<div class="mcard"><div class="mh">${tile(icon, tone, 'sm')}<span class="ml dot-${key}">${label}</span></div>
      <div class="mv">${fmt(v)}<span> / ${fmt(g)} g</span></div>
      <div class="bar m-${key}" role="img" aria-label="${label} ${fmt(v)} of ${fmt(g)} grams"><i style="width:${w}%"></i></div></div>`;
  };

  let week = '';
  for (let i = 6; i >= 0; i--) {
    const d = addDays(S.today, -i);
    const k = S.days[d]?.kcal || 0;
    const g = goalFor(d).kcal || 1;
    const h = Math.min(115, k / g * 100) / 115 * 100;
    const cls = ['wd', k > g ? 'over' : '', d === S.date ? 'sel' : ''].join(' ').trim();
    week += `<button type="button" class="${cls}" data-act="goto" data-date="${d}" aria-label="${esc(dayName(d, { weekday: 'long', day: 'numeric', month: 'short' }))}, ${kfmt(k)} kcal">
      <span class="col"><i style="height:${h}%"></i></span><span>${esc(dayName(d, { weekday: 'narrow' }))}</span></button>`;
  }

  let notices = '';
  if (S.sync === 'off') notices += `<div class="notice warn"><span>${S.mode === 'firebase' ? 'Your log is not being saved. Check your connection, then reload.' : 'Your log is not being saved. Open this page from the Claude app while signed in.'}</span></div>`;
  else if (S.sync === 'slow') notices += `<div class="notice warn"><span>Can't reach your saved data yet. What you see may be out of date.</span></div>`;
  if (gd.starter && S.goalsReady) notices += `<div class="notice"><span>Using starter targets. Set your own.</span><button type="button" data-act="goals">Set goals</button></div>`;
  if (S.builtinFailed) notices += `<div class="notice warn"><span>The built-in food list did not load. Your own foods still work.</span></div>`;

  const sections = MEALS.map(m => {
    const list = entries.filter(e => e.meal === m);
    const mk = totals(list).kcal;
    const rows = list.length ? list.map(e => {
      const f = e.foodId ? foodById(e.foodId) : null;
      const ic = e.unit === 'entry' ? tile('bolt', 'y') : catTile(f?.cat);
      return `<div class="entwrap${S.openRow === e.id ? ' open' : ''}" data-id="${esc(e.id)}">
        <button type="button" class="entdel" data-act="delrow" data-id="${esc(e.id)}" aria-label="Delete ${esc(e.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <button type="button" class="ent" data-act="editentry" data-id="${esc(e.id)}">${ic}
        <span><span class="en">${esc(e.name)}</span><br><span class="em">${e.unit === 'entry' ? 'Quick add' : esc(qtyLabel(e.qty, e.unit))} · P ${fmt(e.p)} · C ${fmt(e.c)} · F ${fmt(e.f)}</span></span>
        <span class="ek">${kfmt(e.kcal)}</span></button></div>`;
    }).join('') : `<div class="empty-ill">${tile('plate', 'g')}<span>Nothing here yet.</span></div>`;
    return `<section class="meal"><div class="meal-h">${mealTile(m)}<h2>${m}</h2><span class="mk">${list.length ? kfmt(mk) + ' kcal' : ''}</span></div>
      ${rows}<div class="mealfoot"><button type="button" class="add" data-act="add" data-meal="${m}">+ Add food</button>${list.length ? `<button type="button" class="add alt" data-act="savecombo" data-meal="${m}">Save as combo</button>` : ''}</div></section>`;
  }).join('');

  // bodyweight
  const w = S.weights.find(x => x.date === S.date);
  const prev = S.weights.find(x => x.date < S.date);
  const draft = S.wDraft && S.wDraft.date === S.date ? S.wDraft.value : null;
  const wval = draft != null ? draft : (w ? fmt(w.kg) : '');
  let wsub;
  if (w && prev) {
    const diff = r1(w.kg - prev.kg);
    wsub = `${diff === 0 ? 'No change' : (diff > 0 ? '+' : '−') + fmt(Math.abs(diff)) + ' kg'} since ${dayName(prev.date, { day: 'numeric', month: 'short' })}`;
  } else if (w) wsub = 'First weigh-in logged';
  else if (prev) wsub = `Last: ${fmt(prev.kg)} kg on ${dayName(prev.date, { day: 'numeric', month: 'short' })}`;
  else wsub = 'Add your weight for the day';
  const weight = `<section class="card wcard">${tile('scale', 'p', 'lg')}
    <div><h2>Bodyweight</h2><p class="sub" id="wsub">${esc(wsub)}</p>
    <div class="wform"><label class="wfield"><input id="wk" inputmode="decimal" autocomplete="off" value="${esc(wval)}" placeholder="0.0" aria-label="Bodyweight in kilograms"><span>kg</span></label>
    <button type="button" class="btn primary" data-act="saveweight">${w ? 'Update' : 'Save'}</button></div></div></section>`;

  return `${notices}${weight}
    <section class="card sum">
      <div class="sumrow">
        <div class="ring">${ring}<div class="ring-c ${over ? 'over' : ''}"><b>${kfmt(Math.abs(left))}</b><span>${over ? 'kcal over' : 'kcal left'}</span></div></div>
        <div class="sumstats">
          <div class="stats2"><div class="stat stat-eaten"><b>${kfmt(t.kcal)}</b><small>Eaten</small></div><div class="stat"><b>${kfmt(gd.kcal)}</b><small>Goal</small></div></div>
          <div class="cheer ${over ? 'over' : ''}">${esc(cheerLine(t, gd, entries.length))}</div>
        </div>
      </div>
      <div class="macro3">${mcard('p', 'Protein', 'drum', 'o')}${mcard('c', 'Carbs', 'bread', 'y')}${mcard('f', 'Fat', 'avocado', 'g')}</div>
      <div class="week" aria-label="Last 7 days">${week}</div>
    </section>${sections}`;
}

function viewGoals() {
  const gd = goalFor(S.today);
  const pc = k => gd.kcal ? Math.round((k === 'f' ? 9 : 4) * gd[k] / gd.kcal * 100) : 0;
  const hist = S.goals.length ? S.goals.map(g => `
    <button type="button" class="hrow" data-act="editgoal" data-from="${esc(g.from)}">
      <span class="hd">From ${esc(dayName(g.from, { day: 'numeric', month: 'short', year: 'numeric' }))}</span><span class="hk">${kfmt(g.kcal)}</span>
      <span class="hm">P ${fmt(g.p)} · C ${fmt(g.c)} · F ${fmt(g.f)}${g.note ? ' · ' + esc(g.note) : ''}</span>
    </button>`).join('') : `<div class="empty-ill">${tile('target', 'r')}<span>No changes saved yet.</span></div>`;
  return `
    <section class="card">
      <div class="goalhero">${tile('target', 'r', 'xl')}
        <div><div class="sub">${gd.starter ? 'Starter targets, not yet set by you' : 'Current daily targets'}</div>
        <div class="goal-k">${kfmt(gd.kcal)} <small>kcal</small></div></div></div>
      <div class="goal-grid">
        <div><b class="dot-p">${fmt(gd.p)} g</b><small>Protein · ${pc('p')}%</small></div>
        <div><b class="dot-c">${fmt(gd.c)} g</b><small>Carbs · ${pc('c')}%</small></div>
        <div><b class="dot-f">${fmt(gd.f)} g</b><small>Fat · ${pc('f')}%</small></div>
      </div>
      <div class="actions" style="margin-top:16px"><button type="button" class="btn primary block" data-act="newgoal">Update goals</button></div>
    </section>
    <div class="section-t">Bodyweight</div>
    ${viewWeightChart()}
    <div class="section-t">History</div>
    <section class="meal hist">${hist}</section>
    <p class="hint">Each change applies from its start date, so past days keep the targets you had then. Days before your first entry use that first entry.</p>${exportCard()}${accountCard()}`;
}

/* Bodyweight chart: weigh-in dots plus a smoothed trend line (each weigh-in moves the trend a quarter of the way) */
function viewWeightChart() {
  const asc = [...S.weights].sort((a, b) => a.date.localeCompare(b.date));
  let tr = null;
  const pts = asc.map(w => { tr = tr == null ? w.kg : tr + 0.25 * (w.kg - tr); return { date: w.date, kg: w.kg, tr }; });
  const seg = `<div class="seg" role="group" aria-label="Chart range">${[[30, '30 days'], [90, '90 days'], [0, 'All']].map(([v, l]) =>
    `<button type="button" data-act="wrange" data-v="${v}" aria-pressed="${S.wRange === v}">${l}</button>`).join('')}</div>`;
  const head = `<div class="goalhero">${tile('scale', 'p', 'xl')}<div><div class="sub">Bodyweight</div>`;
  if (!pts.length) {
    return `<section class="card">${head}<div class="goal-k" style="font-size:20px">No weigh-ins yet</div></div></div>
      <p class="hint" style="padding-top:12px">Add your weight in the box at the top of the Log tab. The chart appears here.</p></section>`;
  }
  const vis = S.wRange ? pts.filter(p => p.date >= addDays(S.today, -(S.wRange - 1))) : pts;
  const last = pts[pts.length - 1];
  let change = '';
  if (vis.length >= 2) {
    const d = r1(vis[vis.length - 1].kg - vis[0].kg);
    change = `<div><b>${d === 0 ? '0' : (d > 0 ? '+' : '−') + fmt(Math.abs(d))} kg</b><small>${S.wRange ? 'In ' + S.wRange + ' days' : 'Overall'}</small></div>`;
  }
  const stats = `<div class="goal-grid wstats"><div><b>${fmt(last.kg)} kg</b><small>Latest, ${esc(dayName(last.date, { day: 'numeric', month: 'short' }))}</small></div>
    <div><b>${fmt(r1(last.tr))} kg</b><small>Trend</small></div>${change || '<div><b>–</b><small>Change</small></div>'}</div>`;

  let svg = '';
  if (vis.length) {
    const W = 320, H = 170, L = 36, R = 12, T = 12, B = 26;
    const vals = vis.flatMap(p => [p.kg, p.tr]);
    let lo = Math.floor(Math.min(...vals) - 0.5), hi = Math.ceil(Math.max(...vals) + 0.5);
    if (hi - lo < 2) { hi += 1; lo -= 1; }
    const day = s => Math.round(parseYmd(s).getTime() / 86400000);
    const d0 = day(vis[0].date), d1 = day(vis[vis.length - 1].date);
    const X = s => d1 === d0 ? (L + W - R) / 2 : L + (day(s) - d0) / (d1 - d0) * (W - L - R);
    const Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const grid = [lo, (lo + hi) / 2, hi].map(v => `<line class="wc-grid" x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="wc-lab" x="${L - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`).join('');
    const line = (key, cls) => vis.length >= 2 ? `<polyline class="${cls}" points="${vis.map(p => X(p.date).toFixed(1) + ',' + Y(p[key]).toFixed(1)).join(' ')}"/>` : '';
    const dots = vis.map(p => `<circle class="wc-dot" cx="${X(p.date).toFixed(1)}" cy="${Y(p.kg).toFixed(1)}" r="3.2"/>`).join('');
    const fx = dayName(vis[0].date, { day: 'numeric', month: 'short' }), lx = dayName(vis[vis.length - 1].date, { day: 'numeric', month: 'short' });
    const xl = vis.length >= 2 ? `<text class="wc-lab" x="${L}" y="${H - 6}">${esc(fx)}</text><text class="wc-lab" x="${W - R}" y="${H - 6}" text-anchor="end">${esc(lx)}</text>`
      : `<text class="wc-lab" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${esc(fx)}</text>`;
    svg = `<svg class="wchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bodyweight chart, ${vis.length} weigh-in${vis.length === 1 ? '' : 's'}, latest ${fmt(last.kg)} kilograms">${grid}${line('kg', 'wc-line')}${line('tr', 'wc-trend')}${dots}${xl}</svg>
      <div class="legend wleg"><span><i class="ld"></i>Weigh-in</span><span><i class="lt"></i>Trend</span></div>`;
  } else {
    svg = `<p class="hint">No weigh-ins in this range.</p>`;
  }
  return `<section class="card">${head}<div class="goal-k" style="font-size:20px">${fmt(last.kg)} <small>kg</small></div></div></div>
    ${stats}<div style="margin:14px 0 8px">${seg}</div>${svg}</section>`;
}

/* Foods tab: build the search shell once so typing never loses focus */
function buildFoodsShell() {
  $('#view').innerHTML = `
    <div class="searchbar"><input id="fq" type="search" placeholder="Search foods" autocomplete="off" value="${esc(S.foodQ)}" aria-label="Search foods"></div>
    <div class="chips" id="fchips"></div>
    <div id="fnote"></div>
    <ul class="flist" id="flist"></ul>`;
}
function chipRow(active, withRecent) {
  const names = [...(withRecent ? ['Recent', 'Combos'] : []), 'All', 'Mine', ...CATS];
  return names.map(n => `<button type="button" class="chip" data-act="chip" aria-pressed="${n === active}" data-cat="${esc(n)}">${esc(n)}</button>`).join('');
}
function foodRow(f, opts = {}) {
  const tag = f.src === 'mine' ? '<span class="tag">Mine</span>' : f.src === 'edited' ? '<span class="tag">Edited</span>' : '';
  const q = opts.qty ? ` · last ${esc(qtyLabel(opts.qty, f.unit))}` : '';
  return `<li class="frow"><button type="button" class="main" data-act="${opts.main}" data-id="${esc(f.id)}">${catTile(f.cat)}
      <span><span class="fn">${esc(f.name)}${tag}</span><br><span class="fm">${esc(perLabel(f))} · ${kfmt(f.kcal)} kcal · P ${fmt(f.p)} C ${fmt(f.c)} F ${fmt(f.f)}${q}</span></span></button>
    ${opts.plus ? `<button type="button" class="plus" data-act="${opts.plus}" data-id="${esc(f.id)}" aria-label="Log ${esc(f.name)}">${ICON.plus}</button>` : '<span></span>'}</li>`;
}
function comboRow(c) {
  const t = comboTotals(c);
  return `<li class="frow"><button type="button" class="main" data-act="opencombo" data-id="${esc(c.id)}">${tile('bowl', 'o')}
      <span><span class="fn">${esc(c.name)}</span><br><span class="fm">${c.items.length} item${c.items.length === 1 ? '' : 's'} · ${kfmt(t.kcal)} kcal · P ${fmt(t.p)} C ${fmt(t.c)} F ${fmt(t.f)}</span></span></button>
    <button type="button" class="plus" data-act="logcombo" data-id="${esc(c.id)}" aria-label="Add ${esc(c.name)}">${ICON.plus}</button></li>`;
}
function renderFoodsList() {
  const list = $('#flist'); if (!list) return;
  $('#fchips').innerHTML = chipRow(S.foodCat, false);
  const res = searchFoods(S.foodQ, S.foodCat);
  const shown = res.slice(0, 80);
  list.innerHTML = shown.length ? shown.map(f => foodRow(f, { main: 'editfood', plus: 'logfood' })).join('')
    : `<li class="empty">${S.foodCat === 'Mine' && !S.foodQ ? 'You have not added any foods yet. Tap New food to add one.' : 'No foods match. Try fewer words, or tap New food.'}</li>`;
  $('#fnote').innerHTML = (res.length > 80 ? `<p class="hint">Showing 80 of ${res.length}. Keep typing to narrow it down.</p>` : '') +
    (S.foodCat === 'Singapore' ? '<p class="hint">Hawker portions vary a lot between stalls. Treat these as estimates and edit them to match your usual stall.</p>' : '');
}

/* ---------- sheets ---------- */
function openSheet(kind, html, state = {}) {
  closeSheet(true);
  sheet = { kind, ...state };
  const root = $('#sheetRoot');
  root.innerHTML = `<div class="sheet-back" data-act="close"></div>
    <div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  $('.sheet').setAttribute('aria-label', $('.sheet h2')?.textContent || 'Dialog');
  document.body.style.overflow = 'hidden';
}
function closeSheet(keepScroll) {
  sheet = null;
  $('#sheetRoot').innerHTML = '';
  if (!keepScroll) document.body.style.overflow = '';
}
const sheetHead = (title, back) => `<div class="sheet-h"><h2>${esc(title)}</h2>
  <button type="button" class="icon-btn" data-act="${back || 'close'}" aria-label="${back ? 'Back' : 'Close'}">${back ? ICON.left : ICON.close}</button></div>`;
const mealSeg = sel => `<div class="seg" role="group" aria-label="Meal">${MEALS.map(m => `<button type="button" data-act="pickmeal" data-meal="${m}" aria-pressed="${m === sel}">${m}</button>`).join('')}</div>`;
const dateNote = () => S.date === S.today ? '' : ` on ${dayName(S.date, { day: 'numeric', month: 'short' })}`;

/* Calendar sheet */
function openCalendar() {
  const ym = S.date.slice(0, 7);
  openSheet('calendar', `${sheetHead('Pick a date')}<div class="sheet-body" id="calbody"></div>`, { ym, marks: {} });
  renderCalendar();
  loadMonth(ym);
}
function calKcal(d) {
  const m = sheet?.marks?.[d.slice(0, 7)];
  if (m && m[d] != null) return m[d];
  return S.days[d]?.kcal || 0;
}
function renderCalendar() {
  if (sheet?.kind !== 'calendar') return;
  const [y, mo] = sheet.ym.split('-').map(Number);
  const first = new Date(y, mo - 1, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const dim = new Date(y, mo, 0).getDate();
  const title = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  let cells = '<span></span>'.repeat(lead);
  for (let d = 1; d <= dim; d++) {
    const date = `${sheet.ym}-${pad(d)}`;
    const k = calKcal(date);
    const cls = ['cal-d', date === S.date ? 'sel' : '', date === S.today ? 'today' : '', k > 0 && k > goalFor(date).kcal ? 'over' : ''].join(' ').trim();
    cells += `<button type="button" class="${cls}" data-act="calpick" data-date="${date}" aria-label="${esc(dayName(date, { weekday: 'long', day: 'numeric', month: 'long' }))}${k > 0 ? ', logged' : ''}">${d}${k > 0 ? '<i></i>' : ''}</button>`;
  }
  $('#calbody').innerHTML = `
    <div class="cal-box">
      <div class="cal-h">
        <button type="button" class="icon-btn" data-act="calprev" aria-label="Previous month">${ICON.left}</button>
        <b>${esc(title)}</b>
        <button type="button" class="icon-btn" data-act="calnext" aria-label="Next month">${ICON.right}</button>
      </div>
      <div class="cal-wd">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(n => `<span>${n}</span>`).join('')}</div>
      <div class="cal-grid">${cells}</div>
    </div>
    <div class="cal-foot"><span class="legend"><i></i>Day with food logged</span><button type="button" class="btn" data-act="caltoday">Today</button></div>`;
}
async function loadMonth(ym) {
  if (!S.db) return;
  try {
    const snap = await withTimeout(col('days').where('date', '>=', ym + '-01').where('date', '<=', ym + '-31').get(), 8000);
    const m = {};
    snap.docs.forEach(d => { const x = d.data(); m[x.date] = x.kcal || 0; });
    if (sheet?.kind === 'calendar') { sheet.marks[ym] = m; if (sheet.ym === ym) renderCalendar(); }
  } catch (e) { /* the dots just stay as they are */ }
}

/* Add food sheet: search, recent, create */
function openAdd(meal) {
  const cat = S.usage.length ? 'Recent' : 'All';
  openSheet('add', `${sheetHead('Add to ' + meal)}
    <div class="sheet-body tight">
      <div class="searchbar"><input id="aq" type="search" placeholder="Search foods" autocomplete="off" aria-label="Search foods"></div>
      <div class="chips" id="achips"></div>
      <ul class="flist" id="alist"></ul>
      <div class="row2"><button type="button" class="btn" data-act="quick">Quick add</button><button type="button" class="btn" data-act="newfood">New food</button></div>
    </div>`, { meal, cat, q: '' });
  renderAddList();
  $('#aq')?.focus();
}
function renderAddList() {
  if (!sheet || sheet.kind !== 'add') return;
  $('#achips').innerHTML = chipRow(sheet.cat, true);
  const list = $('#alist');
  let html;
  if (sheet.cat === 'Combos') {
    const q = sheet.q.trim().toLowerCase();
    const list2 = S.combos.filter(c => !q || c.name.toLowerCase().includes(q));
    html = list2.length ? list2.map(comboRow).join('') : '<li class="empty">No combos yet. Log a meal, then tap Save as combo.</li>';
  } else if (sheet.cat === 'Recent' && !sheet.q) {
    const rec = recentFoods();
    html = rec.length ? rec.map(r => foodRow(r.f, { main: 'pickfood', qty: r.qty })).join('') : '<li class="empty">Foods you log will show up here.</li>';
  } else {
    const res = searchFoods(sheet.q, sheet.cat === 'Recent' ? 'All' : sheet.cat, 60);
    html = res.length ? res.map(f => foodRow(f, { main: 'pickfood' })).join('') : '<li class="empty">No foods match. Try Quick add or New food.</li>';
  }
  list.innerHTML = html;
}
function refreshSheetList() { if (sheet?.kind === 'add') renderAddList(); }

/* Save a logged meal as a combo, and open or add a saved combo */
function openSaveCombo(meal) {
  const items = (S.days[S.date]?.entries || []).filter(e => e.meal === meal)
    .map(e => ({ name: e.name, foodId: e.foodId || null, unit: e.unit, qty: e.qty, base: e.base }));
  if (!items.length) return toast('Nothing logged in ' + meal + ' yet.');
  const t = comboTotals({ items });
  openSheet('savecombo', `${sheetHead('Save as combo')}
    <div class="sheet-body">
      <div class="help">${items.length} item${items.length === 1 ? '' : 's'} from ${esc(meal)} · ${kfmt(t.kcal)} kcal · P ${fmt(t.p)} C ${fmt(t.c)} F ${fmt(t.f)}</div>
      <ul class="combo-items">${items.map(i => `<li>${esc(itemLine(i))}</li>`).join('')}</ul>
      <label class="field"><span>Name</span><input id="cn" placeholder="e.g. Usual breakfast" autocomplete="off" maxlength="60"></label>
      <div class="actions"><button type="button" class="btn primary block" data-act="commitsavecombo">Save combo</button></div>
    </div>`, { meal, items });
  $('#cn').focus();
}
function openCombo(c, meal) {
  const t = comboTotals(c);
  meal = meal || mealByTime();
  openSheet('combo', `${sheetHead(c.name, 'backadd')}
    <div class="sheet-body">
      <div class="help">${kfmt(t.kcal)} kcal · P ${fmt(t.p)} C ${fmt(t.c)} F ${fmt(t.f)}</div>
      <ul class="combo-items">${c.items.map(i => `<li>${esc(itemLine(i))} <span>${kfmt(macrosFor(i.base, i.qty).kcal)} kcal</span></li>`).join('')}</ul>
      ${mealSeg(meal)}
      <div class="actions"><button type="button" class="btn primary block" data-act="commitcombo" id="ccommit">Add to ${esc(meal)}${esc(dateNote())}</button></div>
      <label class="field"><span>Name</span><input id="cn" value="${esc(c.name)}" autocomplete="off" maxlength="60"></label>
      <div class="actions"><button type="button" class="btn block" data-act="renamecombo">Save name</button>
      <button type="button" class="btn danger block" data-act="delcombo">Delete combo</button></div>
    </div>`, { combo: c, meal });
}

/* Quantity sheet for logging a food, or editing a logged entry */
function openQty(food, meal, entry, noBack) {
  const measured = isMeasured(food);
  const start = entry ? entry.qty : (lastQty(food.id) ?? (measured ? 100 : 1));
  const quick = measured ? [50, 100, 150, 200, 250] : [0.5, 1, 1.5, 2, 3];
  openSheet('amount', `${sheetHead(food.name, entry || noBack ? undefined : 'backadd')}
    <div class="sheet-body">
      <div class="help">${kfmt(food.kcal)} kcal per ${esc(perLabel(food))}</div>
      <div class="qty">
        <button type="button" data-act="qminus" aria-label="Less">−</button>
        <div class="qin"><input id="q" inputmode="decimal" value="${fmt(start)}" aria-label="Amount"><span class="qu">${esc(food.unit)}</span></div>
        <button type="button" data-act="qplus" aria-label="More">+</button>
      </div>
      <div class="chips">${quick.map(n => `<button type="button" class="chip" data-act="qset" data-v="${n}">${n === 0.5 ? '½' : n === 1.5 ? '1½' : n}</button>`).join('')}</div>
      <div class="preview"><div class="pk" id="pk"></div><div class="pm" id="pm"></div></div>
      ${mealSeg(meal)}
      <div class="actions">
        <button type="button" class="btn primary block" data-act="commitqty" id="commit"></button>
        ${entry ? '<button type="button" class="btn danger block" data-act="delentry">Remove from log</button>' : ''}
      </div>
    </div>`, { food, meal, entry, step: measured ? 10 : 0.5 });
  updateQtyPreview();
  const q = $('#q'); q.focus(); q.select();
}
function readQty() { return num($('#q').value); }
function updateQtyPreview() {
  if (!sheet || sheet.kind !== 'amount') return;
  const q = readQty();
  const base = sheet.entry ? sheet.entry.base : sheet.food;
  const ok = q > 0;
  const m = ok ? macrosFor(base, q) : { kcal: 0, p: 0, c: 0, f: 0 };
  $('#pk').innerHTML = `${kfmt(m.kcal)}<small>kcal</small>`;
  $('#pm').innerHTML = `<div class="dot-p">${fmt(m.p)} g<small>Protein</small></div><div class="dot-c">${fmt(m.c)} g<small>Carbs</small></div><div class="dot-f">${fmt(m.f)} g<small>Fat</small></div>`;
  $('#commit').textContent = (sheet.entry ? 'Save changes' : `Add to ${sheet.meal}`) + (sheet.entry ? '' : dateNote());
  $('#commit').disabled = !ok;
}

function openQuick(meal, entry) {
  const b = entry?.base;
  const v = x => (b ? fmt(x) : '');
  openSheet('quick', `${sheetHead(entry ? 'Edit quick add' : 'Quick add', entry ? undefined : 'backadd')}
    <div class="sheet-body">
      <label class="field"><span>Name (optional)</span><input id="qn" value="${esc(entry?.name === 'Quick add' ? '' : entry?.name || '')}" placeholder="Quick add" autocomplete="off"></label>
      <label class="field"><span>Calories</span><input id="qk" inputmode="decimal" value="${v(b?.kcal)}" placeholder="kcal"></label>
      <div class="row3">
        <label class="field"><span>Protein g</span><input id="qp" inputmode="decimal" value="${v(b?.p)}" placeholder="0"></label>
        <label class="field"><span>Carbs g</span><input id="qc" inputmode="decimal" value="${v(b?.c)}" placeholder="0"></label>
        <label class="field"><span>Fat g</span><input id="qf" inputmode="decimal" value="${v(b?.f)}" placeholder="0"></label>
      </div>
      <div class="help" id="qhelp"></div>
      ${mealSeg(meal)}
      <div class="actions">
        <button type="button" class="btn primary block" data-act="commitquick">${entry ? 'Save changes' : 'Add to ' + meal + dateNote()}</button>
        ${entry ? '<button type="button" class="btn danger block" data-act="delentry">Remove from log</button>' : ''}
      </div>
    </div>`, { meal, entry });
  updateQuickHelp();
}
function readQuick() {
  const g = id => { const raw = $(id).value.trim(); return raw === '' ? 0 : num(raw); };
  const m = { p: g('#qp'), c: g('#qc'), f: g('#qf') };
  const rawK = $('#qk').value.trim();
  m.kcal = rawK === '' ? Math.round(4 * m.p + 4 * m.c + 9 * m.f) : num(rawK);
  return m;
}
function updateQuickHelp() {
  if (sheet?.kind !== 'quick') return;
  const m = readQuick();
  const el = $('#qhelp');
  if ($('#qk').value.trim() === '' && (m.p || m.c || m.f)) el.textContent = `Calories will be set from the macros: ${kfmt(m.kcal)} kcal.`;
  else el.textContent = '';
}

/* Create or edit a food */
function openFood(food, returnTo, meal) {
  const isNew = !food;
  const f = food || { name: '', unit: 'g', per: 100, kcal: '', p: '', c: '', f: '' };
  const kind = isMeasured(f) ? f.unit : 'serving';
  const label = kind === 'serving' ? f.unit : '';
  const built = food?.src === 'built', edited = food?.src === 'edited';
  openSheet('food', `${sheetHead(isNew ? 'New food' : 'Edit food', returnTo)}
    <div class="sheet-body">
      ${built ? '<div class="notice"><span>Saving makes your own copy. The original list stays as it was.</span></div>' : ''}
      <label class="field"><span>Name</span><input id="fn" value="${esc(f.name)}" autocomplete="off" placeholder="e.g. Homemade chicken wrap"></label>
      <div class="field"><span>Macros below are for</span>
        <div class="row2" style="grid-template-columns:1fr 1.2fr">
          <input id="fper" inputmode="decimal" value="${fmt(f.per)}" aria-label="Amount">
          <select id="funit" aria-label="Unit"><option value="g">g</option><option value="ml">ml</option><option value="serving">serving</option></select>
        </div></div>
      <label class="field" id="flabelwrap"><span>Serving name</span><input id="flabel" value="${esc(label)}" placeholder="plate, bowl, piece, cup" autocomplete="off"></label>
      <label class="field"><span>Calories</span><input id="fk" inputmode="decimal" value="${f.kcal === '' ? '' : fmt(f.kcal)}" placeholder="kcal"></label>
      <div class="row3">
        <label class="field"><span>Protein g</span><input id="fp" inputmode="decimal" value="${f.p === '' ? '' : fmt(f.p)}" placeholder="0"></label>
        <label class="field"><span>Carbs g</span><input id="fc" inputmode="decimal" value="${f.c === '' ? '' : fmt(f.c)}" placeholder="0"></label>
        <label class="field"><span>Fat g</span><input id="ff" inputmode="decimal" value="${f.f === '' ? '' : fmt(f.f)}" placeholder="0"></label>
      </div>
      <div class="help" id="fhelp"></div>
      <div class="actions">
        <button type="button" class="btn primary block" data-act="savefood">${built ? 'Save my copy' : 'Save food'}</button>
        ${edited ? '<button type="button" class="btn block" data-act="resetfood">Reset to original</button>' : ''}
        ${food?.src === 'mine' ? '<button type="button" class="btn danger block" data-act="delfood">Delete food</button>' : ''}
      </div>
    </div>`, { food, returnTo, meal });
  $('#funit').value = kind;
  syncFoodForm();
}
function syncFoodForm() {
  if (sheet?.kind !== 'food') return;
  const u = $('#funit').value;
  $('#flabelwrap').style.display = u === 'serving' ? '' : 'none';
  if (u === 'serving' && $('#fper').dataset.touched !== '1' && num($('#fper').value) === 100) $('#fper').value = '1';
  const p = num($('#fp').value) || 0, c = num($('#fc').value) || 0, f = num($('#ff').value) || 0;
  const calc = Math.round(4 * p + 4 * c + 9 * f);
  const k = num($('#fk').value);
  const el = $('#fhelp');
  if (!Number.isFinite(k) && (p || c || f)) el.innerHTML = `Calories will be set from the macros: ${kfmt(calc)} kcal.`;
  else if (Number.isFinite(k) && (p || c || f) && Math.abs(k - calc) > Math.max(25, k * 0.15)) el.innerHTML = `The macros add up to about ${kfmt(calc)} kcal. <button type="button" data-act="usecalc" data-v="${calc}">Use that</button>`;
  else el.textContent = '';
}
function saveFoodForm() {
  const name = $('#fn').value.trim();
  const u = $('#funit').value;
  const unit = u === 'serving' ? ($('#flabel').value.trim() || 'serving') : u;
  const per = num($('#fper').value);
  const g = id => { const raw = $(id).value.trim(); return raw === '' ? 0 : num(raw); };
  const p = g('#fp'), c = g('#fc'), f = g('#ff');
  const rawK = $('#fk').value.trim();
  const kcal = rawK === '' ? Math.round(4 * p + 4 * c + 9 * f) : num(rawK);
  if (!name) return toast('Give the food a name.');
  if (!(per > 0)) return toast('Enter the amount the macros are for.');
  if (![kcal, p, c, f].every(x => Number.isFinite(x) && x >= 0)) return toast('Check the numbers. They need to be zero or more.');
  const old = sheet.food;
  const id = old ? old.id : 'u_' + uid8();
  const data = { name, unit, per, kcal: r1(kcal), p: r1(p), c: r1(c), f: r1(f) };
  if (old && old.cat) data.cat = old.cat;
  saveFoodDoc(id, data);
  const back = sheet.returnTo, meal = sheet.meal || mealByTime();
  toast(old ? 'Food saved.' : 'Food added.');
  if (back === 'backadd') { openAdd(meal); sheet.cat = 'All'; sheet.q = name; $('#aq').value = name; renderAddList(); } else closeSheet();
}

/* Goals sheet */
function openGoal(existing) {
  const base = existing || goalFor(S.today);
  const from = existing ? existing.from : S.today;
  openSheet('goals', `${sheetHead(existing ? 'Edit goal change' : 'Update goals')}
    <div class="sheet-body">
      <label class="field"><span>Starts on</span><input id="gd" type="date" value="${from}" ${existing ? 'disabled' : ''}></label>
      <label class="field"><span>Calories</span><input id="gk" inputmode="decimal" value="${fmt(base.kcal)}"></label>
      <div class="row3">
        <label class="field"><span>Protein g</span><input id="gp" inputmode="decimal" value="${fmt(base.p)}"></label>
        <label class="field"><span>Carbs g</span><input id="gc" inputmode="decimal" value="${fmt(base.c)}"></label>
        <label class="field"><span>Fat g</span><input id="gf" inputmode="decimal" value="${fmt(base.f)}"></label>
      </div>
      <div class="help" id="ghelp"></div>
      <label class="field"><span>Note (optional)</span><input id="gn" value="${esc(existing?.note || '')}" placeholder="e.g. Cut, week 1" autocomplete="off"></label>
      <div class="actions">
        <button type="button" class="btn primary block" data-act="savegoal">Save goals</button>
        ${existing ? '<button type="button" class="btn danger block" data-act="delgoal">Delete this change</button>' : ''}
      </div>
    </div>`, { existing });
  syncGoalForm();
}
function readGoal() {
  return { kcal: num($('#gk').value), p: num($('#gp').value), c: num($('#gc').value), f: num($('#gf').value) };
}
function syncGoalForm() {
  if (sheet?.kind !== 'goals') return;
  const g = readGoal();
  if (![g.p, g.c, g.f].every(Number.isFinite)) { $('#ghelp').textContent = ''; return; }
  const calc = kcalFromMacros(g);
  $('#ghelp').innerHTML = Number.isFinite(g.kcal) && Math.abs(g.kcal - calc) <= 30
    ? `Macros add up to ${kfmt(calc)} kcal.`
    : `Macros add up to ${kfmt(calc)} kcal. <button type="button" data-act="goalcalc" data-v="${calc}">Set calories to match</button>`;
}

/* ---------- Excel export ---------- */
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
function loadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    const t = setTimeout(() => reject(new Error('timeout')), 20000);
    s.src = XLSX_URL;
    s.onload = () => { clearTimeout(t); window.XLSX ? resolve(window.XLSX) : reject(new Error('missing')); };
    s.onerror = () => { clearTimeout(t); reject(new Error('load')); };
    document.head.appendChild(s);
  });
}
const xlDate = s => { const [y, m, d] = s.split('-').map(Number); return { t: 'n', v: Date.UTC(y, m - 1, d) / 86400000 + 25569, z: 'yyyy-mm-dd' }; };

async function gatherAll() {
  if (!S.db) return { days: Object.values(S.days), weights: [...S.weights], goals: [...S.goals] };
  const get = async name => (await withTimeout(col(name).get(), 20000)).docs.map(d => d.data());
  const [days, weights, goals] = await Promise.all([get('days'), get('weights'), get('goals')]);
  return { days, weights, goals };
}

function buildWorkbook(X, data) {
  const goals = [...data.goals].sort((a, b) => b.from.localeCompare(a.from));
  const gFor = date => { const g = goals.find(x => x.from <= date) || goals[goals.length - 1]; return g || { ...STARTER }; };
  const days = [...data.days].sort((a, b) => a.date.localeCompare(b.date));
  const wAsc = [...data.weights].sort((a, b) => a.date.localeCompare(b.date));
  const wBy = Object.fromEntries(wAsc.map(w => [w.date, w.kg]));
  const dayBy = Object.fromEntries(days.map(d => [d.date, d]));
  const dates = [...new Set([...days.map(d => d.date), ...wAsc.map(w => w.date)])].sort();

  const daily = [['Date', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Calorie goal', 'Protein goal (g)', 'Carbs goal (g)', 'Fat goal (g)', 'Bodyweight (kg)']];
  for (const dt of dates) {
    const d = dayBy[dt], g = gFor(dt);
    daily.push([xlDate(dt), d ? Math.round(d.kcal) : null, d ? d.p : null, d ? d.c : null, d ? d.f : null, g.kcal, g.p, g.c, g.f, wBy[dt] ?? null]);
  }
  const entries = [['Date', 'Meal', 'Food', 'Amount', 'Unit', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)']];
  for (const d of days) {
    const sorted = [...d.entries].sort((a, b) => MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal) || a.t - b.t);
    for (const e of sorted) entries.push([xlDate(d.date), e.meal, e.name, e.unit === 'entry' ? null : e.qty, e.unit === 'entry' ? 'quick add' : e.unit, Math.round(e.kcal), e.p, e.c, e.f]);
  }
  const weight = [['Date', 'Weight (kg)', 'Trend (kg)']];
  let tr = null;
  for (const w of wAsc) { tr = tr == null ? w.kg : tr + 0.25 * (w.kg - tr); weight.push([xlDate(w.date), w.kg, r1(tr * 100) / 100]); }
  const goalRows = [['Starts on', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Note']];
  for (const g of [...goals].reverse()) goalRows.push([xlDate(g.from), g.kcal, g.p, g.c, g.f, g.note || '']);

  const wb = X.utils.book_new();
  const add = (name, rows, widths) => {
    const ws = X.utils.aoa_to_sheet(rows);
    ws['!cols'] = widths.map(w => ({ wch: w }));
    X.utils.book_append_sheet(wb, ws, name);
  };
  add('Daily', daily, [12, 10, 12, 10, 9, 13, 16, 14, 12, 16]);
  add('Entries', entries, [12, 11, 36, 9, 10, 10, 12, 10, 9]);
  add('Weight', weight, [12, 12, 12]);
  add('Goals', goalRows, [12, 10, 12, 10, 9, 30]);
  return wb;
}

async function exportExcel() {
  if (S.exporting || !S.dl) return;
  S.exporting = true; render();
  try {
    const [X, data] = await Promise.all([loadXlsx(), gatherAll()]);
    if (!data.days.length && !data.weights.length) { toast('Nothing to export yet. Log some food first.'); return; }
    const wb = buildWorkbook(X, data);
    const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
    const res = await S.dl.save({ filename: `${S.today}-macro-log.xlsx`, data: buf });
    if (res?.status === 'saved') toast('Excel file saved.');
  } catch (e) {
    const code = e && e.code;
    if (code === 'declined') { /* the person said no */ }
    else if (code === 'host_unavailable') toast('This app cannot save files here. Open the page in a browser or on a computer.');
    else if (e && (e.message === 'load' || e.message === 'timeout' || e.message === 'missing')) toast('Could not load the Excel tool. Check your connection and try again.');
    else toast('Could not create the Excel file.');
  } finally { S.exporting = false; render(); }
}

function exportCard() {
  if (!S.dl) return '';
  return `<div class="section-t">Export</div>
    <section class="card exp">${tile('sheet', 'g', 'xl')}
      <div><h2>Excel export</h2><p class="sub">Daily totals, every entry, weigh-ins and goals in one workbook.</p>
      <button type="button" class="btn primary" data-act="export" ${S.exporting ? 'disabled' : ''}>${S.exporting ? 'Preparing…' : 'Download .xlsx'}</button></div></section>`;
}

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  if (Date.now() < swipeBlockUntil) { ev.preventDefault(); return; }
  const el = ev.target.closest('[data-act]');
  if (!el) { if (S.openRow) setOpenRow(null); return; }
  const a = el.dataset.act;
  const d = el.dataset;
  switch (a) {
    case 'tab': closeSheet(); setTab(d.tab); break;
    case 'goals': setTab('goals'); break;
    case 'prevday': setDate(addDays(S.date, -1)); break;
    case 'nextday': setDate(addDays(S.date, 1)); break;
    case 'goto': setDate(d.date); break;
    case 'export': exportExcel(); break;
    case 'authswitch': S.authView = S.authView === 'signup' ? 'signin' : 'signup'; S.authEmail = $('#ae')?.value.trim() || S.authEmail; $('#view').innerHTML = viewAuth(); break;
    case 'authreset': resetPassword(); break;
    case 'signout': S.auth?.signOut().then(() => location.reload()); break;
    case 'wrange': S.wRange = Number(d.v); render(); break;
    case 'calendar': openCalendar(); break;
    case 'calprev': case 'calnext':
      sheet.ym = shiftMonth(sheet.ym, a === 'calnext' ? 1 : -1);
      renderCalendar(); loadMonth(sheet.ym); break;
    case 'calpick': closeSheet(); setDate(d.date); break;
    case 'caltoday': closeSheet(); setDate(S.today); break;
    case 'saveweight': {
      const raw = $('#wk').value.trim();
      const existing = S.weights.find(w => w.date === S.date);
      if (raw === '') {
        if (existing) { saveWeight(S.date, null); S.wDraft = null; toast('Weight removed.'); }
        else toast('Enter your weight in kg.');
        break;
      }
      const kg = num(raw);
      if (!(kg >= 20 && kg <= 400)) return toast('Enter a weight between 20 and 400 kg.');
      saveWeight(S.date, r1(kg)); S.wDraft = null; toast('Weight saved.');
      document.activeElement?.blur?.();
      break;
    }
    case 'close': closeSheet(); break;
    case 'add': openAdd(d.meal); break;
    case 'backadd': { const wasCombo = sheet?.kind === 'combo'; openAdd(sheet?.meal || mealByTime()); if (wasCombo) { sheet.cat = 'Combos'; renderAddList(); } break; }
    case 'chip':
      if (sheet?.kind === 'add') { sheet.cat = d.cat; renderAddList(); }
      else { S.foodCat = d.cat; renderFoodsList(); }
      break;
    case 'pickfood': { const f = foodById(d.id); if (f) openQty(f, sheet?.meal || mealByTime()); break; }
    case 'logfood': { const f = foodById(d.id); if (f) openQty(f, mealByTime(), null, true); break; }
    case 'editfood': { const f = foodById(d.id); if (f) openFood(f); break; }
    case 'newfood': {
      const fromAdd = sheet?.kind === 'add';
      openFood(null, fromAdd ? 'backadd' : undefined, sheet?.meal);
      break;
    }
    case 'quick': openQuick(sheet.meal); break;
    case 'savecombo': openSaveCombo(d.meal); break;
    case 'commitsavecombo': {
      const name = $('#cn').value.trim();
      if (!name) return toast('Give the combo a name.');
      saveComboDoc({ id: 'c_' + uid8(), name, items: clone(sheet.items), t: Date.now() });
      closeSheet(); toast('Combo saved.'); break;
    }
    case 'opencombo': { const c = S.combos.find(x => x.id === d.id); if (c) openCombo(c, sheet?.meal); break; }
    case 'logcombo': {
      const c = S.combos.find(x => x.id === d.id); if (!c) break;
      const meal = sheet?.meal || mealByTime();
      logCombo(S.date, meal, c); closeSheet(); toast(`Added ${c.name} to ${meal}.`); break;
    }
    case 'commitcombo': logCombo(S.date, sheet.meal, sheet.combo); { const nm = sheet.combo.name, ml = sheet.meal; closeSheet(); toast(`Added ${nm} to ${ml}.`); } break;
    case 'renamecombo': {
      const name = $('#cn').value.trim();
      if (!name) return toast('Give the combo a name.');
      saveComboDoc({ ...sheet.combo, name }); sheet.combo = { ...sheet.combo, name };
      $('.sheet h2').textContent = name; toast('Name saved.'); break;
    }
    case 'delcombo':
      if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Tap again to delete'; break; }
      deleteComboDoc(sheet.combo.id); closeSheet(); toast('Combo deleted. Logged meals keep their entries.'); break;
    case 'pickmeal':
      sheet.meal = d.meal;
      document.querySelectorAll('[data-act="pickmeal"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.meal === d.meal)));
      if (sheet.kind === 'amount') updateQtyPreview();
      else if (sheet.kind === 'combo') $('#ccommit').textContent = 'Add to ' + d.meal + dateNote();
      else if (sheet.kind === 'quick' && !sheet.entry) $('[data-act="commitquick"]').textContent = 'Add to ' + d.meal + dateNote();
      break;
    case 'qminus': case 'qplus': {
      const cur = readQty() || 0;
      const nxt = Math.max(0, r1(cur + (a === 'qplus' ? 1 : -1) * sheet.step));
      $('#q').value = fmt(nxt); updateQtyPreview(); break;
    }
    case 'qset': $('#q').value = d.v; updateQtyPreview(); break;
    case 'commitqty': {
      const q = readQty();
      if (!(q > 0)) return toast('Enter an amount above zero.');
      if (sheet.entry) updateEntry(S.date, sheet.entry.id, { qty: q, meal: sheet.meal });
      else logFood(S.date, sheet.meal, sheet.food, q);
      closeSheet(); break;
    }
    case 'commitquick': {
      const m = readQuick();
      if (![m.kcal, m.p, m.c, m.f].every(x => Number.isFinite(x) && x >= 0)) return toast('Check the numbers. They need to be zero or more.');
      if (!(m.kcal > 0 || m.p > 0 || m.c > 0 || m.f > 0)) return toast('Enter calories or at least one macro.');
      const name = $('#qn').value.trim();
      if (sheet.entry) {
        const e = sheet.entry;
        updateEntry(S.date, e.id, { name: name || 'Quick add', meal: sheet.meal, base: { per: 1, kcal: m.kcal, p: m.p, c: m.c, f: m.f } });
      } else logQuick(S.date, sheet.meal, name, m);
      closeSheet(); break;
    }
    case 'delrow': deleteRow(d.id); break;
    case 'editentry': {
      if (S.openRow) { setOpenRow(null); break; }
      const e = (S.days[S.date]?.entries || []).find(x => x.id === d.id);
      if (!e) break;
      if (e.unit === 'entry') openQuick(e.meal, e);
      else {
        const live = foodById(e.foodId);
        openQty({ name: e.name, unit: e.unit, per: e.base.per, kcal: e.base.kcal, p: e.base.p, c: e.base.c, f: e.base.f, id: e.foodId, src: live?.src }, e.meal, e);
      }
      break;
    }
    case 'delentry':
      if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Tap again to remove'; break; }
      removeEntry(S.date, sheet.entry.id); closeSheet(); break;
    case 'usecalc': $('#fk').value = d.v; syncFoodForm(); break;
    case 'savefood': saveFoodForm(); break;
    case 'resetfood': deleteFoodDoc(sheet.food.id); closeSheet(); toast('Back to the original.'); break;
    case 'delfood':
      if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Tap again to delete'; break; }
      deleteFoodDoc(sheet.food.id); closeSheet(); toast('Food deleted. Logged entries keep their numbers.'); break;
    case 'newgoal': openGoal(); break;
    case 'editgoal': openGoal(S.goals.find(g => g.from === d.from)); break;
    case 'goalcalc': $('#gk').value = d.v; syncGoalForm(); break;
    case 'savegoal': {
      const g = readGoal();
      const from = sheet.existing ? sheet.existing.from : $('#gd').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return toast('Pick a start date.');
      if (![g.kcal, g.p, g.c, g.f].every(x => Number.isFinite(x) && x > 0)) return toast('Fill in calories and all three macros.');
      saveGoalDoc({ from, kcal: Math.round(g.kcal), p: r1(g.p), c: r1(g.c), f: r1(g.f), note: $('#gn').value.trim(), t: Date.now() });
      closeSheet(); toast('Goals saved.'); break;
    }
    case 'delgoal':
      if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'Tap again to delete'; break; }
      deleteGoalDoc(sheet.existing.from); closeSheet(); break;
  }
});

document.addEventListener('input', ev => {
  const id = ev.target.id;
  if (id === 'fq') { S.foodQ = ev.target.value; renderFoodsList(); }
  else if (id === 'aq' && sheet?.kind === 'add') { sheet.q = ev.target.value; renderAddList(); }
  else if (id === 'wk') S.wDraft = { date: S.date, value: ev.target.value };
  else if (id === 'q') updateQtyPreview();
  else if (['qk', 'qp', 'qc', 'qf'].includes(id)) updateQuickHelp();
  else if (['fk', 'fp', 'fc', 'ff', 'funit'].includes(id)) syncFoodForm();
  else if (id === 'fper') { ev.target.dataset.touched = '1'; }
  else if (['gk', 'gp', 'gc', 'gf'].includes(id)) syncGoalForm();
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'authform') doAuth();
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'funit') syncFoodForm();
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && sheet) closeSheet();
  if (ev.key === 'Enter' && sheet?.kind === 'amount' && ev.target.id === 'q') $('#commit').click();
  if (ev.key === 'Enter' && ev.target.id === 'wk') $('[data-act="saveweight"]').click();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  const now = ymd(new Date());
  if (now !== S.today) { const onToday = S.date === S.today; S.today = now; if (onToday) setDate(now); else render(); }
});

/* ---------- swipe left on an entry: first swipe shows the X, a second swipe deletes ---------- */
const ROW_OPEN = 76;
let swipeBlockUntil = 0, drag = null;
function setOpenRow(id) {
  S.openRow = id;
  document.querySelectorAll('.entwrap').forEach(w => w.classList.toggle('open', w.dataset.id === id));
}
function deleteRow(id) {
  S.openRow = null;
  const w = [...document.querySelectorAll('.entwrap')].find(n => n.dataset.id === id);
  if (w) w.classList.add('gone');
  setTimeout(() => removeEntry(S.date, id), w ? 180 : 0);
}
document.addEventListener('pointerdown', ev => {
  const w = ev.target.closest('.entwrap');
  if (!w || ev.target.closest('.entdel')) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  if (S.openRow && S.openRow !== w.dataset.id) setOpenRow(null);
  drag = { w, id: w.dataset.id, x: ev.clientX, y: ev.clientY, base: w.classList.contains('open') ? -ROW_OPEN : 0, dx: 0, active: false };
});
document.addEventListener('pointermove', ev => {
  if (!drag) return;
  const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
  if (!drag.active) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // a vertical scroll, not a swipe
    drag.active = true; drag.w.classList.add('drag');
    try { drag.w.setPointerCapture && drag.w.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
  }
  drag.dx = dx;
  drag.w.style.setProperty('--dx', Math.max(-ROW_OPEN - 70, Math.min(0, drag.base + dx)) + 'px');
});
function endDrag(cancel) {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.active) return;
  d.w.classList.remove('drag'); d.w.style.removeProperty('--dx');
  swipeBlockUntil = Date.now() + 350;
  if (cancel) return;
  const open = d.w.classList.contains('open');
  if (!open && d.dx < -40) setOpenRow(d.id);
  else if (open && d.dx < -40) deleteRow(d.id);
  else if (open && d.dx > 30) setOpenRow(null);
}
document.addEventListener('pointerup', () => endDrag(false));
document.addEventListener('pointercancel', () => endDrag(true));

/* ---------- keep the box you are typing in above the keyboard ---------- */
function syncViewport() {
  const vv = window.visualViewport;
  if (!vv) return;
  const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
  const root = document.documentElement;
  root.style.setProperty('--kb', kb + 'px');
  if (kb > 80) root.style.setProperty('--sheet-max', Math.round(vv.height - 8) + 'px'); else root.style.removeProperty('--sheet-max');
  root.classList.toggle('kb', kb > 80);
}
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncViewport);
  window.visualViewport.addEventListener('scroll', syncViewport);
  syncViewport();
}
document.addEventListener('focusin', ev => {
  const el = ev.target;
  if (!el.matches || !el.matches('input, select, textarea')) return;
  setTimeout(() => { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ } }, 300);
});

/* ---------- boot ---------- */
async function loadBuiltin() {
  try {
    const r = await fetch('foods.json');
    if (!r.ok) throw new Error('bad status');
    S.builtin = await r.json();
  } catch (e) { S.builtinFailed = true; S.builtin = []; }
  dropFoodCache(); scheduleRender(); refreshSheetList();
}

const browserDl = {
  save: async ({ filename, data }) => {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    return { status: 'saved' };
  },
};
async function initDownloads() {
  if (S.mode === 'firebase') { S.dl = browserDl; scheduleRender(); return; }
  try { S.dl = (await window.claude?.use?.('downloads')) || null; } catch (e) { S.dl = null; }
  if (S.dl) scheduleRender();
}

function start(saved) {
  if (saved?.tab) S.tab = saved.tab;
  if (saved?.date && /^\d{4}-\d{2}-\d{2}$/.test(saved.date)) S.date = saved.date;
  if (S.tab === 'foods') { renderNav(); renderTop(); buildFoodsShell(); renderFoodsList(); } else render();
  loadBuiltin();
  initData();
  initDownloads();
}

window.claude?.hot?.snapshot(() => ({ tab: S.tab, date: S.date }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
