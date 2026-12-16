<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms));
  const st = window.__store;
  const prev = () => ({ headline: { title: 'h', body: 'b' }, articles: [], changes: [], relations: [], agreements: { add: [], end: [] }, briefings: [{ country: 'USA', text: 'Our forces crossed into Iran at dawn.' }], markets: null, rumours: [], press: [], outcomes: [{ country: 'USA', ref: 'USA-1', action: 'Declare war', result: 'The war began with air strikes on Iranian bases.' }], warnings: [], imgs: {} });
  try {
    for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    st['world/agreements'] = { list: [{ id: 'd1', type: 'defence', parties: ['IRN', 'RUS'], turn: 2 }, { id: 't1', type: 'trade', parties: ['CHN', 'USA'], turn: 2, terms: 'A very long set of trade terms covering semiconductors, soybeans, rare earths, shipping lanes, tariffs, investment screening, and a joint committee that meets every quarter to resolve disputes.' }], ended: [] };
    st['orders/test-USA'] = { turn: 8, actions: [{ key: 'declare_war', target: 'IRN', cost: 2, detail: 'Strike nuclear sites' }, { key: 'mobilise', cost: 1 }], free: '' };
    st['orders/test-IRN'] = { turn: 8, actions: [], free: '' };
    await S.db.doc('x/ping').set({ n: 1 }); await w(500);
    const exp = buildExport(); out.push('exportWar=' + /USA vs IRN .*DECLARED THIS TURN/.test(exp) + ' rules=' + /WARS — the app enforces/.test(exp));
    const usa0 = { ...S.countries.USA.stats };
    S.relDoc = null; S.preview = prev(); await publishTurn(); await w(500);
    const wars = st['world/wars']; out.push('wars=' + JSON.stringify((wars?.list || []).map(x => `${x.a}-${x.d}:${x.score}/${x.turns}`)));
    const usa1 = st['countries/USA'].stats; out.push('USA treasury ' + usa0.treasury + '->' + usa1.treasury + ' military ' + usa0.military + '->' + usa1.military + ' approval ' + usa0.approval + '->' + usa1.approval);
    const rec = st['briefings/test-USA/items/t8']; out.push('rec.wars=' + JSON.stringify((rec?.wars || []).map(x => [x.vs, x.delta, x.score, x.mineT, x.theirsT])));
    out.push('rel USA-IRN=' + st['world/relations'].pairs[relKey('USA', 'IRN')] + ' USA-RUS=' + st['world/relations'].pairs[relKey('USA', 'RUS')]);
    out.push('notice=' + (st['notices/ALL']?.list || []).map(n => n.text).join(' | '));
    // turn 9: peace accepted
    st['outbox/gm/msgs/pp'] = { ch: 'dm:IRN-USA', kind: 'proposal', from: 'IRN', proposal: { type: 'peace', terms: 'ceasefire', duration: 0 }, turn: 9, ts: 10 };
    st['outbox/gm/msgs/pa'] = { ch: 'dm:IRN-USA', kind: 'accept', from: 'USA', ref: 'pp', turn: 9, ts: 11 };
    await S.db.doc('x/ping').set({ n: 2 }); await w(500);
    out.push('turn=' + S.game.turn + ' S.wars=' + (S.wars || []).length);
    // render nation as USA before peace
    setPlayAs('USA'); await w(300); location.hash = 'nation'; await w(400); S.ui.open = { 'hist-t8': true }; draw();
    out.push('warPanel=' + !!document.querySelector('.warpanel') + ' hsecs=' + [...document.querySelectorAll('#hist-t8 .hsec')].map(x => x.className.split('hsec-')[1]).join(',') + ' jump=' + document.querySelectorAll('#hist-t8 .hjump-b').length + ' tcards=' + document.querySelectorAll('.tcard').length + ' clamp=' + !!document.querySelector('.tcard-terms.clamp'));
    document.title = 'SHOT'; await w(100);
    setPlayAs(null); await w(300);
    S.relDoc = null; S.preview = prev(); S.preview.outcomes = []; await publishTurn(); await w(500);
    out.push('afterPeace wars=' + (st['world/wars'].list || []).length + ' ended=' + JSON.stringify((st['world/wars'].ended || []).map(x => x.why)));
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
