<script>
/* Test-only fake of the artifact database (window.claude.use('db')). Seeds turn 8 with the GM signed in. */
(function(){
  const store = {}; const subs = [];
  const notify = () => subs.forEach(f => f());
  const snapDoc = p => ({ id: p.split('/').pop(), exists: p in store, data: () => store[p] && JSON.parse(JSON.stringify(store[p])) });
  const kids = p => Object.keys(store).filter(k => k.startsWith(p + '/') && k.slice(p.length + 1).split('/').length === 1).sort();
  const mkDoc = p => ({ id: p.split('/').pop(), path: p,
    get: async () => snapDoc(p), set: async (d, o) => { store[p] = o && o.merge ? { ...(store[p] || {}), ...d } : d; notify(); },
    update: async d => { store[p] = { ...(store[p] || {}), ...d }; notify(); }, delete: async () => { delete store[p]; notify(); },
    onSnapshot: (n) => { const f = () => n(snapDoc(p)); subs.push(f); setTimeout(f, 0); return () => {}; }, collection: s => mkCol(p + '/' + s) });
  const mkCol = p => { const q = { path: p, orderBy: () => q, limit: () => q, where: () => q,
    get: async () => { const d = kids(p).map(snapDoc); return { docs: d, size: d.length, empty: !d.length }; },
    onSnapshot: (n) => { const f = () => { const d = kids(p).map(snapDoc); n({ docs: d, size: d.length, empty: !d.length }); }; subs.push(f); setTimeout(f, 0); return () => {}; },
    doc: id => mkDoc(p + '/' + (id || Math.random().toString(36).slice(2))), add: async d => { const id = Math.random().toString(36).slice(2); store[p + '/' + id] = d; notify(); return mkDoc(p + '/' + id); } }; return q; };
  const db = { doc: mkDoc, collection: mkCol, batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()), commit: async () => { for (const o of ops) await o(); } }; } };
  store['game/state'] = { phase: 'orders', turn: 8, season: 1, date: '2027-04-12', gmId: 'gm', deadline: Date.now() + 3600e3 };
  window.__store = store;
  window.claude = { use: async k => k === 'db' ? db : { me: async () => ({ id: 'gm', isOwner: true }), profiles: async ids => Object.fromEntries(ids.map(i => [i, { id: i, name: i }])) } };
})();
</script>
