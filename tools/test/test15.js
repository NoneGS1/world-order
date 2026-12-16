<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms));
  const st = window.__store;
  try {
    for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    ['USA','RUS','CHN','IRN','GBR','FRA'].forEach(c => st['orders/test-' + c] = { turn: 8, actions: [], free: '' });
    st['world/agreements'] = { list: [{ id: 't1', type: 'trade', parties: ['CHN', 'IRN'], turn: 2 }], ended: [] };
    const M = (id, from, extra) => st['outbox/gm/msgs/' + id] = { ch: 'assembly', from, turn: 8, ts: Date.now() + Object.keys(st).length, text: '', ...extra };
    M('r1', 'GBR', { kind: 'resolution', text: 'The Assembly imposes sanctions on Iran over the attacks.', resolution: { type: 'sanctions', target: 'IRN' } });
    M('r2', 'RUS', { kind: 'resolution', text: 'The Assembly condemns US aggression.', resolution: { type: 'condemn', target: 'USA' } });
    M('v1', 'FRA', { kind: 'rvote', ref: 'r1', vote: 'yes' }); M('v2', 'CHN', { kind: 'rvote', ref: 'r1', vote: 'abstain' }); M('v3', 'IRN', { kind: 'rvote', ref: 'r1', vote: 'no' });
    M('v4', 'USA', { kind: 'rvote', ref: 'r2', vote: 'no' }); M('v5', 'IRN', { kind: 'rvote', ref: 'r2', vote: 'yes' });
    await S.db.doc('x/ping').set({ n: 1 }); await w(500);
    setPlayAs('USA'); await w(300); location.hash = 'diplomacy'; await w(300); S.channel = 'assembly'; writeLS('wo-notice-' + seatKey(), Date.now() + 1e9); draw(); document.getElementById('gmnotice')?.remove();
    out.push('cards=' + document.querySelectorAll('.reso').length + ' rvoteHidden=' + !/rvote/.test(document.getElementById('msgs')?.textContent || '') + ' voteBtns=' + document.querySelectorAll('[data-act="rvote"]').length);
    out.push('vetoNote=' + /Vetoed by United States/.test(document.body.textContent));
    document.querySelector('[data-act="rvote"][data-id="r1"][data-vote="yes"]').click(); await w(400);
    const nv = Object.entries(st).filter(([k, v]) => v.kind === 'rvote' && v.from === 'USA' && v.ref === 'r1'); out.push('usaVoteSaved=' + nv.length + ' ch=' + (nv[0]?.[1].ch));
    // propose form
    S.ui.resOpen = true; S.ui.resType = 'aid'; draw(); out.push('form=' + !!document.querySelector('.reso-form') + ' target=' + !!document.getElementById('resTarget'));
    S.ui.resOpen = false;
    out.push('export=' + /sanctions on IRN.*PASSED/i.test(buildExport()) + ' veto=' + /VETOED by USA/.test(buildExport()));
    setPlayAs(null); await w(300);
    const irn0 = { ...S.countries.IRN.stats };
    S.relDoc = null; S.preview = { headline: { title: 'h', body: 'b' }, articles: [], changes: [], relations: [], agreements: { add: [], end: [] }, briefings: [], markets: null, rumours: [], press: [], outcomes: [], warnings: [], imgs: {} };
    await publishTurn(); await w(500);
    const R = st['world/resolutions']; out.push('results=' + JSON.stringify(R.list.map(x => [x.type, x.target, x.passed, x.yes.length, x.no.length, x.vetoedBy])) + ' sanctions=' + JSON.stringify(R.sanctions));
    const irn1 = st['countries/IRN'].stats; out.push('IRN econ ' + irn0.economy + '->' + irn1.economy + ' rep ' + irn0.reputation + '->' + irn1.reputation);
    out.push('rel GBR-IRN ' + (startRelations()[relKey('GBR','IRN')] ?? 0) + '->' + st['world/relations'].pairs[relKey('GBR','IRN')]);
    out.push('notice=' + (st['notices/ALL']?.list || []).map(n => n.text).join(' | '));
    await w(300); out.push('tradePaused=' + tradeTrouble('CHN', 'IRN'));
    out.push('rec=' + JSON.stringify((st['briefings/test-USA/items/t8']?.resolutions || []).map(x => [x.type, x.myVote])));
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
