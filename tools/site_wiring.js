/* ---------- Data wiring (Firebase) ---------- */
/* ====== Your settings ====== */
const CLUB_NAME = 'Politics Club';        // shown on the sign-in page
const ALLOWED_DOMAIN = 'example.edu';     // only these Google accounts can play; use the same domain in firestore.rules ('' = any Google account)
const BOT_API = '';                       // optional: URL of your own Telegram bot backend; empty = no Telegram alerts
async function botCall(path, body) {
  if (!BOT_API) throw new Error('bot not configured');
  const token = await S.auth.getToken();
  const r = await fetch(BOT_API + path, { method: body === undefined ? 'GET' : 'POST', headers: { Authorization: 'Bearer ' + token, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error('bot ' + r.status);
  return r.json();
}
function botEvent(ev) { if (!BOT_API || !S.auth) return; botCall('/wo/event', ev).catch(e => console.warn('bot event failed', e)); }
async function tgRefresh() { if (!BOT_API) return; S.tg = { loading: true }; render(); try { S.tg = await botCall('/wo/link-status'); } catch (e) { S.tg = { error: true }; } render(); }
const backendReady = new Promise(r => { window.__setBackend = r; });
function emailAllowed(email) { return !!email && (!ALLOWED_DOMAIN || email.toLowerCase().endsWith('@' + ALLOWED_DOMAIN)); }
function makeUser(fbUser) {
  const cache = {};
  return {
    profiles: async ids => {
      const out = {};
      await Promise.all([...new Set(ids)].map(async id => {
        if (!(id in cache)) {
          if (String(id).startsWith('test-')) cache[id] = '';
          else { try { const s = await S.db.doc('profiles/' + id).get(); cache[id] = s.exists ? (s.data().name || '') : ''; } catch (e) { cache[id] = ''; } }
        }
        out[id] = { id, name: cache[id] };
      }));
      return out;
    },
  };
}
async function refreshNames() {
  if (!S.user) return;
  const ids = new Set(); Object.values(S.countries).forEach(c => c.player && ids.add(c.player)); Object.keys(S.claims).forEach(u => ids.add(u));
  if (!ids.size) return;
  const ps = await S.user.profiles([...ids]); let changed = false;
  for (const [id, p] of Object.entries(ps)) { const n = p.name || ''; if (S.names[id] !== n) { S.names[id] = n; changed = true; } }
  if (changed) render();
}
/* Messages live in channels/<channel>/msgs. The database only lets the two countries in a private channel (and the GM) read it. */
const chanSubs = {}, contactSub = {};
function noteContact(ch) {
  const [a, b] = ch.slice(3).split('-');
  [[a, b], [b, a]].forEach(([x, y]) => { if (!S.countries[x] || (!S.isGM && x !== myCode()) || S.contacts?.[y] && x === myCode()) return;
    S.db.doc('contacts/' + x).set({ [y]: true }, { merge: true }).catch(() => {}); });
}
function syncChannels() {
  if (!S.db || !S.me?.id) return;
  if (S.isGM) {
    if (!chanSubs.__all) chanSubs.__all = S.db.group('msgs').limit(4000).onSnapshot(s => { const by = {}; s.docs.forEach(d => { const m = { id: d.id, ...d.data() }; m._path = `channels/${m.ch}/msgs/${d.id}`; (by[m.ch] ||= []).push(m); }); S.msgs = by; render(); }, e => console.warn('messages', e));
    return;
  }
  const mine = myCode(); const want = new Set(['assembly']);
  /* Contacts with background nations live in contacts/<CODE>, private to that country's leader and the GM. */
  if (contactSub.code !== mine) { if (contactSub.off) contactSub.off(); contactSub.off = null; contactSub.code = mine; S.contacts = {};
    if (mine && !S.playAs) contactSub.off = S.db.doc('contacts/' + mine).onSnapshot(s => { S.contacts = s.exists ? s.data() : {}; syncChannels(); render(); }, () => {}); }
  if (mine) {
    allCodes().forEach(c => { if (c !== mine) want.add(channelFor(mine, c)); });
    Object.keys(S.contacts || {}).forEach(c => { if (c !== mine) want.add(channelFor(mine, c)); });
    if (S.channel.startsWith('dm:') && S.channel.slice(3).split('-').includes(mine)) want.add(S.channel);
    Object.values(S.blocs || {}).filter(b => (b.members || []).includes(mine)).forEach(b => want.add('bloc:' + b.id));
  }
  for (const ch of Object.keys(chanSubs)) if (!want.has(ch)) { chanSubs[ch](); delete chanSubs[ch]; delete S.msgs[ch]; }
  for (const ch of want) if (!chanSubs[ch]) chanSubs[ch] = S.db.collection(`channels/${ch}/msgs`).orderBy('ts', 'desc').limit(150).onSnapshot(s => { S.msgs[ch] = s.docs.map(d => ({ id: d.id, ...d.data(), _path: `channels/${ch}/msgs/${d.id}` })); render(); }, e => console.warn(ch, e));
}
function syncOutboxes() { syncChannels(); }
async function boot() {
  route();
  const be = await Promise.race([backendReady, new Promise(r => setTimeout(() => r({ error: 'timeout' }), 15000))]);
  if (!be || be.error) { S.offline = true; S.offlineReason = be?.error || 'load'; S.ready = true; render(); return; }
  S.db = be.db; S.auth = be.auth;
  be.auth.onChange(u => {
    if (S.authed !== undefined && !!u !== S.authed) { location.reload(); return; }
    S.authed = !!u;
    if (!u) { S.signedOut = true; S.ready = true; render(); return; }
    if (!emailAllowed(u.email)) { S.wrongDomain = u.email || 'this account'; be.auth.signOut(); return; }
    startGame(u);
  });
}
async function startGame(u) {
  const db = S.db;
  S.user = makeUser(u); S.me = { id: u.uid, name: u.displayName || '', email: u.email || '', isOwner: false };
  db.doc('profiles/' + u.uid).set({ name: u.displayName || u.email.split('@')[0], seen: Date.now() }, { merge: true }).catch(() => {});
  db.doc('profiles/' + u.uid).onSnapshot(s => { S.profile = s.exists ? s.data() : {}; render(); }, () => {});
  db.collection('claims').onSnapshot(s => { S.claims = {}; s.docs.forEach(d => S.claims[d.id] = d.data()); refreshNames(); render(); }, () => {});
  const timer = setTimeout(() => { S.slow = true; render(); }, 10000);
  const done = () => { clearTimeout(timer); S.slow = false; S.ready = true; };
  let gm = null; try { gm = await db.doc('config/gm').get(); } catch (e) {}
  S.gmUid = gm?.exists ? gm.data().uid : null; S.noGM = !S.gmUid; S.isGM = S.gmUid === u.uid; S.me.isOwner = S.isGM;
  db.doc('game/state').onSnapshot(s => { done(); { const prev = S.game; S.game = s.exists ? s.data() : null; gameChanged(prev, S.game); } syncChannels(); syncNotices(); render(); }, () => { done(); S.game = null; render(); });
  db.collection('countries').onSnapshot(s => { if (s.docs.length) { S.countries = {}; s.docs.forEach(d => S.countries[d.id] = migrateCountry(d.data())); } else S.countries = previewCountries(); syncChannels(); syncTestBriefings(); syncNotices(); refreshNames(); render(); }, () => {});
  db.collection('news').orderBy('turn', 'desc').limit(15).onSnapshot(s => { S.news = {}; s.docs.forEach(d => S.news[d.id] = d.data()); render(); }, () => {});
  db.doc('world/agreements').onSnapshot(s => { S.agreements = s.exists ? (s.data().list || []) : []; S.agreementsEnded = s.exists ? (s.data().ended || []) : []; render(); }, () => {});
  db.doc('world/resolutions').onSnapshot(s => { const d = s.exists ? s.data() : {}; S.resolutions = d.list || []; S.sanctions = d.sanctions || {}; S.resTurn = d.turn ?? null; render(); }, () => {});
  db.doc('world/wars').onSnapshot(s => { const d = s.exists ? s.data() : {}; S.wars = d.list || []; S.warsEnded = d.ended || []; S.warsTurn = d.turn ?? null; render(); }, () => {});
  db.collection('blocs').onSnapshot(s => { S.blocs = {}; s.docs.forEach(d => S.blocs[d.id] = { ...d.data(), id: d.id }); syncChannels(); render(); }, () => {});
  db.doc('world/results').onSnapshot(s => { S.results = s.exists ? s.data() : null; render(); }, () => {});
  db.doc('votes/' + u.uid).onSnapshot(s => { S.myVote = s.exists ? s.data() : null; render(); }, () => {});
  db.doc('world/relations').onSnapshot(s => { S.relExists = s.exists; S.relDoc = s.exists ? s.data() : null; S.relations = s.exists ? (s.data().pairs || {}) : null; render(); }, () => {});
  db.doc('orders/' + u.uid).onSnapshot(s => { S.myOrder = s.exists ? s.data() : null; if (S.myOrder?.turn === S.draft.turn && !S.draft.actions.length && !S.draft.free) S.draft.turn = null; render(); }, () => {});
  db.collection(`briefings/${u.uid}/items`).onSnapshot(s => { S.briefings = {}; s.docs.forEach(d => S.briefings[d.id] = d.data()); render(); }, () => {});
  if (S.isGM) {
    try { S.playAs = localStorage.getItem('wo-playAs') || null; } catch (e) { S.playAs = null; }
    syncTestBriefings();
    db.collection('orders').onSnapshot(s => { S.allOrders = {}; s.docs.forEach(d => S.allOrders[d.id] = d.data()); render(); }, () => {});
    db.collection('reports').onSnapshot(s => { S.reports = {}; s.docs.forEach(d => S.reports[d.id] = { ...d.data(), id: d.id }); render(); }, () => {});
    db.collection('votes').onSnapshot(s => { S.votes = {}; s.docs.forEach(d => S.votes[d.id] = d.data()); render(); }, () => {});
    db.doc('gm/notes').onSnapshot(s => { S.gm = s.exists ? s.data() : {}; render(); }, () => {});
    db.doc('gm/ai').onSnapshot(s => { S.aiCfg = s.exists ? s.data() : {}; render(); }, () => {});
    db.doc('gm/ailog').onSnapshot(s => { S.aiLog = s.exists ? s.data() : null; render(); }, () => {});
  }
  syncChannels();
  render();
}
boot();
</script>

<script type="module">
/* ====== Paste your Firebase web config here (Firebase console → Project settings → Your apps). It is not a secret. ====== */
const FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_AUTH_DOMAIN",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_STORAGE_BUCKET",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
const V = '10.12.2', BASE = `https://www.gstatic.com/firebasejs/${V}/`;
try {
  if (!FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey.startsWith('PASTE')) window.__setBackend({ error: 'config' });
  else {
    const [{ initializeApp }, A, F] = await Promise.all([import(BASE + 'firebase-app.js'), import(BASE + 'firebase-auth.js'), import(BASE + 'firebase-firestore.js')]);
    const app = initializeApp(FIREBASE_CONFIG);
    const auth = A.getAuth(app);
    let fs;
    try { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
    catch (e) { fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true }); }
    // Small adapter so the game code keeps one simple data API: doc(), collection(), onSnapshot(), set(), update()...
    const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata });
    const wrapQ = q => ({ docs: q.docs.map(wrapDoc), size: q.size, empty: q.empty, metadata: q.metadata });
    const mkQuery = (base, cons = []) => { const q = cons.length ? F.query(base, ...cons) : base; return {
      orderBy: (f, d) => mkQuery(base, [...cons, F.orderBy(f, d || 'asc')]),
      limit: n => mkQuery(base, [...cons, F.limit(n)]),
      get: async () => wrapQ(await F.getDocs(q)),
      onSnapshot: (next, err) => F.onSnapshot(q, { includeMetadataChanges: false }, s => next(wrapQ(s)), err) }; };
    const mkDoc = path => { const ref = F.doc(fs, path); return { id: ref.id, path,
      get: async () => wrapDoc(await F.getDoc(ref)), set: (d, o) => F.setDoc(ref, d, o || {}), update: d => F.updateDoc(ref, d), delete: () => F.deleteDoc(ref),
      onSnapshot: (next, err) => F.onSnapshot(ref, s => next(wrapDoc(s)), err), collection: sub => mkCol(path + '/' + sub) }; };
    const mkCol = path => { const ref = F.collection(fs, path); return Object.assign(mkQuery(ref), { path,
      doc: id => mkDoc(id ? path + '/' + id : F.doc(ref).path), add: async d => mkDoc((await F.addDoc(ref, d)).path) }); };
    const db = { doc: mkDoc, collection: mkCol, group: name => mkQuery(F.collectionGroup(fs, name)) };
    const provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ ...(ALLOWED_DOMAIN ? { hd: ALLOWED_DOMAIN } : {}), prompt: 'select_account' }); // Google only offers accounts from your domain
    window.__setBackend({ db, auth: {
      onChange: cb => A.onAuthStateChanged(auth, cb),
      getToken: () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.reject(new Error('signed out')),
      signIn: async () => { try { await A.signInWithPopup(auth, provider); } catch (e) { if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) await A.signInWithRedirect(auth, provider); else throw e; } },
      signOut: () => A.signOut(auth) } });
  }
} catch (e) { console.error(e); window.__setBackend({ error: 'load', detail: String(e) }); }
</script>
</body>
</html>
