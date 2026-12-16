<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  try {
    const cs = sortedCodes(); out.push('active=' + cs.slice(0,6).join(','));
    S.relations = { ...startRelations() };
    S.relations[relKey('KAZ','CHN')] = 60; S.relations[relKey('KAZ','UKR')] = 0; S.relations[relKey('KAZ','IRN')] = -50;
    S.relations[relKey('CHN','USA')] = -60; S.relations[relKey('CHN','IND')] = -45;
    S.agreements = [ { id: 'a1', type: 'trade', parties: ['CHN','KAZ'], turn: 3 }, { id: 'a2', type: 'trade', parties: ['KAZ','UKR'], turn: 3 },
      { id: 'a3', type: 'trade', parties: ['IRN','KAZ'], turn: 3 }, { id: 'a4', type: 'trade', parties: ['KAZ','ITA'], turn: 3 } ];
    const b = budget(S.countries.KAZ); out.push('lines=' + b.lines.filter(l => /Trade/.test(l[0])).map(l => l[0] + ':' + l[1]).join(' | '));
    out.push('fx=' + treatyFx(S.agreements[0]));
    out.push('rivalsOfCHN=' + tradeRivals('KAZ','CHN').join(','));
    const R = turnRules(S.countries.KAZ, S.countries.KAZ.policy, [], {}); out.push('apprFrac=' + R.frac.approval);
    S.agreements = []; const R0 = turnRules(S.countries.KAZ, S.countries.KAZ.policy, [], {}); out.push('apprFrac0=' + R0.frac.approval);
    // publish with an accepted trade proposal KAZ-CHN
    S.agreements = [];
    window.__store['outbox/gm/msgs/p1'] = { ch: 'dm:CHN-KAZ', kind: 'proposal', from: 'KAZ', proposal: { type: 'trade', terms: 'oil', duration: 5 }, turn: 8, ts: 1 };
    window.__store['outbox/gm/msgs/r1'] = { ch: 'dm:CHN-KAZ', kind: 'accept', from: 'CHN', ref: 'p1', turn: 8, ts: 2 };
    for (const [k, v] of Object.entries(S.countries)) window.__store['countries/' + k] = JSON.parse(JSON.stringify(v));
    window.__store['world/relations'] = { pairs: S.relations }; await new Promise(r => setTimeout(r, 300));
    S.relDoc = null;
    S.preview = { headline: { title: 'h', body: 'b' }, articles: [], changes: [], relations: [], agreements: { add: [], end: [] }, briefings: [], markets: null, rumours: [], press: [], outcomes: [] };
    out.push('msgs=' + allMsgs().length); S.relations = { ...S.relations }; await publishTurn();
    const st = window.__store; const pairs = st['world/relations']?.pairs || {};
    out.push('agreements=' + JSON.stringify((st['world/agreements']?.list || []).map(a => a.type + ':' + a.parties.join('-'))));
    out.push('KAZ-USA=' + pairs[relKey('KAZ','USA')] + ' (was ' + startRelations()[relKey('KAZ','USA')] + ') KAZ-IND=' + pairs[relKey('KAZ','IND')] + ' (was ' + startRelations()[relKey('KAZ','IND')] + ')');
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
