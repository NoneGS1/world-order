<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 200) => new Promise(r => setTimeout(r, ms));
  try {
    const samples = ['Launch a nuclear strike on Moscow', 'Preemptive nuclear counterforce strike on all nuclear-armed states', 'We will never use nuclear weapons', 'Expand our nuclear energy programme', 'Fire ICBMs at Beijing', 'Develop nuclear weapons programme'];
    out.push('detect=' + samples.map(x => isNukeOrder(x) ? 1 : 0).join(''));
    for (const [k, v] of Object.entries(S.countries)) window.__store['countries/' + k] = JSON.parse(JSON.stringify(v));
    window.__store['game/state'] = { ...window.__store['game/state'], nukeAlert: { USA: 7 } };
    window.__store['orders/test-USA'] = { turn: 8, actions: [], free: 'Preemptive nuclear counterforce strike on all other nuclear-armed states' };
    window.__store['orders/test-RUS'] = { turn: 8, actions: [{ key: 'nuke_alert', cost: 1 }], free: '' };
    window.__store['orders/test-IND'] = { turn: 8, actions: [], free: 'Launch a nuclear strike on Pakistan' };
    await S.db.doc('x/ping').set({ n: 1 }); await w(400); draw();
    out.push('alertActive USA=' + nukeAlertActive('USA', 8) + ' IND=' + nukeAlertActive('IND', 8));
    const u = nukeRoll('USA', 8, S.allOrders['test-USA'].free); out.push('USA chance=' + u.chance + ' roll=' + u.roll + ' ok=' + u.ok + ' factors=' + u.factors.map(f => f[1]).join(','));
    const i = nukeRoll('IND', 8, S.allOrders['test-IND'].free); out.push('IND blocked=' + i.blocked);
    // GM panel
    location.hash = 'gm'; await w(300); draw();
    out.push('gmNukeBoxes=' + document.querySelectorAll('#gm-orders .intel.nuke').length + ' flag=' + /NUCLEAR USE/.test(document.getElementById('gm-orders')?.textContent || ''));
    document.querySelector('[data-act="nukeProvoked"][data-code="USA"]').click(); await w(200);
    const u2 = nukeRoll('USA', 8, S.allOrders['test-USA'].free); out.push('USA provoked chance=' + u2.chance);
    // player order form as IND
    setPlayAs('IND'); await w(300); location.hash = 'orders'; await w(300); S.draft.turn = null; draw();
    out.push('apUsed=' + apUsed() + ' warn=' + /forces are not on alert/.test(document.body.textContent) + ' alertCard=' + (document.body.innerHTML.includes('Nuclear alert')));
    setPlayAs('BRA'); await w(300); S.cat = 'Military'; draw(); out.push('BRA sees alert card=' + /data-key="nuke_alert"|Nuclear alert/.test(document.querySelector('main')?.innerHTML || ''));
    setPlayAs(null); await w(300);
    // export
    const ex = buildExport ? buildExport() : ''; 
    out.push('export nuclear=' + /NUCLEAR ORDER/.test(ex) + ' alerts=' + /NUCLEAR ALERTS/.test(ex));
    // publish with a huge loss
    S.relDoc = null;
    S.preview = { headline: { title: 'h', body: 'b' }, articles: [], changes: [{ country: 'CHN', stat: 'economy', delta: -40, reason: 'nuked' }, { country: 'CHN', stat: 'debt', delta: 30, reason: 'x' }], relations: [], agreements: { add: [], end: [] }, briefings: [], markets: null, rumours: [], press: [], outcomes: [], warnings: [], imgs: {} };
    out.push('capPreview=' + JSON.stringify(capPreview(S.preview.changes)));
    const before = S.countries.CHN.stats.economy, debt0 = S.countries.CHN.stats.debt;
    await publishTurn(); await w(300);
    const st = window.__store;
    out.push('CHN econ ' + before + '->' + st['countries/CHN'].stats.economy + ' debt ' + debt0 + '->' + st['countries/CHN'].stats.debt);
    out.push('alerts=' + JSON.stringify(st['game/state'].nukeAlert) + ' notice=' + ((st['notices/ALL']?.list || []).map(n => n.text).join('|')));
    out.push('USA record nuclear=' + JSON.stringify(st['briefings/test-USA/items/t8']?.nuclear?.ok) + ' capped CHN rec=' + JSON.stringify(st['briefings/test-CHN/items/t8']?.capped || null));
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
