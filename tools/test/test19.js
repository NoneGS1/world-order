<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms)); const st = window.__store;
  try {
    out.push('template=' + TEMPLATE.length + ' codes=' + TEMPLATE.slice(20).map(t => t[0]).join(','));
    // simulate the live game: only the old 20 exist, relations exist
    for (const [k, v] of Object.entries(S.countries)) if (TEMPLATE.slice(0, 20).some(t => t[0] === k)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    st['world/relations'] = { pairs: { 'RUS-USA': -70 } };
    st['game/state'] = { ...st['game/state'], phase: 'lobby', turn: 0 };
    await S.db.doc('x/ping').set({ n: 1 }); await w(500);
    location.hash = 'gm'; await w(300); draw();
    out.push('notice=' + (document.querySelector('[data-act="rosterUpdate"]')?.closest('.notice')?.textContent || 'none').replace(/\s+/g, ' ').slice(0, 160));
    await updateRoster(); await w(500);
    out.push('countries=' + Object.keys(st).filter(k => k.startsWith('countries/')).length + ' inPlay=' + sortedCodes().length);
    const pr = st['world/relations'].pairs; out.push('rel kept RUS-USA=' + pr['RUS-USA'] + ' new ISR-USA=' + pr[relKey('ISR', 'USA')] + ' UZB-KAZ=' + pr[relKey('UZB', 'KAZ')]);
    out.push('flags=' + ['UZB','ISR','ARE','POL','ITA','CAN','ARG','NGA','AUS','VNM'].map(c => /<svg/.test(flag(c, 16)) ? 1 : 0).join(''));
    out.push('budgets=' + ['UZB','ISR','NGA','VNM'].map(c => budget(S.countries[c]).treasury).join(','));
    out.push('score=' + ['UZB','AUS'].map(c => progressScore(S.countries[c]).toFixed(1)).join(','));
    location.hash = 'map'; await w(300); draw(); await w(300);
    out.push('mapPaths=' + ['UZB','ISR','AUS'].map(c => !!document.querySelector(`.map [data-code="${c}"]`)).join(','));
    out.push('notice gone=' + !needsRosterUpdate());
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
